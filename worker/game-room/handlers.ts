import { exports } from 'cloudflare:workers';
import { z } from 'zod';

import { ErrorCode, createError } from '@shared/errors';
import { gamePhaseMachine, type GamePhaseEvent, phaseAllowsEmoji } from '@shared/phase-rules';
import { normalizeName } from '@shared/results-report';
import { LIMITS, nicknameSchema } from '@shared/validation';

import {
	ALL_ANSWERED_DELAY_MS,
	END_REVEAL_DELAY_MS,
	MAX_PLAYERS,
	QUESTION_MODIFIER_DURATION_MS,
	QUESTION_READING_MS,
	timeLimitOf,
	buildGameResult,
	processAnswersAndUpdateScores,
	recordQuestionPicks,
	questionHasModifiers,
} from '../game';
import { timingSafeEqual } from '../lib/utilities';
import {
	type BroadcastContext,
	activePlayerCount,
	allOnlineAnswered,
	broadcastPresence,
	onlinePlayerIds,
	broadcastGameEnd,
	broadcastGetReady,
	broadcastLeaderboard,
	broadcastLobbyUpdate,
	broadcastQuestionModifier,
	broadcastQuestionStart,
	broadcastReveal,
	broadcastToRole,
	getReadyCountdownMs,
	sendMessage,
} from './broadcast-helpers';
import { sendCurrentStateToPlayer } from './state-sync';
import { type WebSocketAttachment, getAttachment } from './types';

import type { Answer, ClientMessage, EmojiReaction, GameState, Player } from '@shared/types';

/**
 * Storage context interface for handler operations.
 */
export interface StorageContext {
	storage: DurableObjectStorage;
	env: Env;
}

/**
 * Full handler context combining broadcast and storage capabilities.
 */
export interface HandlerContext extends BroadcastContext, StorageContext {
	setAlarm: (timestamp: number) => Promise<void>;
}

/**
 * Handle player connect message - hosts are pre-authenticated via /websocket/host
 */
export async function handlePlayerConnect(
	context: HandlerContext,
	ws: WebSocket,
	data: Extract<ClientMessage, { type: 'connect' }>,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	const state = await getFullGameState();
	if (!state) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_NOT_FOUND) });
		ws.close(4004, 'Game not found');
		return;
	}

	// Only handle player connections - hosts use the pre-authenticated /websocket/host path
	if (data.role === 'host') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.HOST_ENDPOINT_REQUIRED) });
		ws.close(4003, 'Forbidden');
		return;
	}

	// Player connection
	const playerId = data.playerId;
	const playerToken = data.playerToken;
	const existingPlayer = playerId ? state.players.find((p) => p.id === playerId) : undefined;

	// If reconnecting with valid playerId, verify the secure token
	if (existingPlayer) {
		// Validate player token for reconnection security
		if (!playerToken || !existingPlayer.token || !timingSafeEqual(existingPlayer.token, playerToken)) {
			sendMessage(ws, { type: 'error', ...createError(ErrorCode.INVALID_SESSION_TOKEN) });
			ws.close(4003, 'Invalid session token');
			return;
		}

		ws.serializeAttachment({
			role: 'player',
			playerId: playerId,
			authenticated: true,
		} satisfies WebSocketAttachment);

		// Send back the token so client can verify/restore it
		sendMessage(ws, { type: 'connected', role: 'player', playerId, playerToken: existingPlayer.token });
		sendCurrentStateToPlayer(ws, state, playerId!, context.env);
		// Back online: the host's grey name and counts turn normal again
		await handlePresenceChange(context, getFullGameState);
	} else {
		// New player - needs to join
		ws.serializeAttachment({
			role: 'player',
			authenticated: true, // Authenticated but not yet joined
		} satisfies WebSocketAttachment);

		sendMessage(ws, { type: 'connected', role: 'player' });

		// Latecomers may join until the game is over (like Kahoot); only the end screen is closed
		if (state.phase.startsWith('END')) {
			sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_ALREADY_STARTED) });
		}
	}
}

/** Same rule as the pre/post report: names differing only in case or spacing are one person. */
function sameName(a: string, b: string): boolean {
	return normalizeName(a) === normalizeName(b);
}

/**
 * Handle player join request.
 */
export async function handleJoin(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	nickname: string,
	getFullGameState: () => Promise<GameState | undefined>,
	avatar?: string,
): Promise<void> {
	if (attachment.role !== 'player') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ONLY_PLAYERS_CAN_JOIN) });
		return;
	}

	if (attachment.playerId) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ALREADY_JOINED) });
		return;
	}

	// Validate nickname with Zod
	const nicknameResult = nicknameSchema.safeParse(nickname);
	if (!nicknameResult.success) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.VALIDATION_ERROR, z.prettifyError(nicknameResult.error)) });
		return;
	}
	const validatedNickname = nicknameResult.data;

	const state = await getFullGameState();
	if (!state) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_NOT_FOUND) });
		return;
	}
	if (state.phase.startsWith('END')) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_ALREADY_STARTED) });
		return;
	}

	const sameNamePlayer = state.players.find((p) => sameName(p.name, validatedNickname));
	if (sameNamePlayer) {
		// A phone that died and came back on another device keeps its place and score, so the
		// pre/post test still has one row per person. A name that is still online stays taken.
		if (onlinePlayerIds(context).has(sameNamePlayer.id)) {
			sendMessage(ws, { type: 'error', ...createError(ErrorCode.NICKNAME_TAKEN) });
			return;
		}
		sameNamePlayer.token = crypto.randomUUID();
		await context.storage.put('game_state', state);
		await admitPlayer(context, ws, attachment, state, sameNamePlayer, getFullGameState);
		return;
	}

	if (state.players.length >= MAX_PLAYERS) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_FULL) });
		return;
	}

	const newPlayer: Player = {
		id: crypto.randomUUID(),
		name: validatedNickname,
		avatar,
		score: 0,
		answered: false,
		token: crypto.randomUUID(),
	};
	state.players.push(newPlayer);
	await context.storage.put('game_state', state);
	await admitPlayer(context, ws, attachment, state, newPlayer, getFullGameState);
}

/** Bind the socket to the player, confirm with their token, and bring them to the current screen. */
async function admitPlayer(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	state: GameState,
	player: Player,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	ws.serializeAttachment({ ...attachment, playerId: player.id } satisfies WebSocketAttachment);
	sendMessage(ws, { type: 'connected', role: 'player', playerId: player.id, playerToken: player.token });

	if (state.phase === 'LOBBY') {
		broadcastLobbyUpdate(context, state);
		return;
	}
	// Joined mid-game: show the current question (or reveal / leaderboard) and update the host's counts
	sendCurrentStateToPlayer(ws, state, player.id, context.env);
	await handlePresenceChange(context, getFullGameState);
}

/**
 * Handle host starting the game.
 */
export async function handleStartGame(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	if (attachment.role !== 'host') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ONLY_HOST_CAN_START) });
		return;
	}

	const state = await getFullGameState();
	if (!state || state.phase !== 'LOBBY') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_NOT_IN_LOBBY) });
		return;
	}

	// Transition to GET_READY phase with countdown before first question
	state.phase = gamePhaseMachine.transition(state.phase, 'START_GAME');
	state.phaseVersion++;
	state.phaseEnteredAt = Date.now();
	await context.storage.put('game_state', state);

	// Broadcast get ready message to all clients
	broadcastGetReady(context, state);

	// Schedule automatic transition to QUESTION phase after countdown
	await context.setAlarm(Date.now() + getReadyCountdownMs(context.env));
}

/**
 * Handle player submitting an answer.
 */
export async function handleSubmitAnswer(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	answerIndex: number,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	if (attachment.role !== 'player' || !attachment.playerId) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ONLY_PLAYERS_CAN_ANSWER) });
		return;
	}

	// Validate answer index
	if (typeof answerIndex !== 'number' || answerIndex < 0 || answerIndex >= LIMITS.OPTIONS_MAX) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.INVALID_ANSWER_INDEX) });
		return;
	}

	const state = await getFullGameState();
	if (!state || state.phase !== 'QUESTION:ANSWERING') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.NOT_IN_QUESTION_PHASE) });
		return;
	}

	const playerId = attachment.playerId;
	if (state.answers.some((a) => a.playerId === playerId)) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ALREADY_ANSWERED) });
		return;
	}

	// Defense-in-depth: clamp to non-negative to prevent score inflation from timing edge cases
	const timeTaken = Math.max(0, Date.now() - state.questionStartTime);
	if (timeTaken > timeLimitOf(state)) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.TIME_EXPIRED) });
		return;
	}

	const answer: Answer = { playerId, answerIndex, time: timeTaken };
	state.answers.push(answer);
	await context.storage.put('game_state', state);

	// Confirm to player
	sendMessage(ws, { type: 'answerReceived', answerIndex });

	// Notify host of answer count, out of the players still in play (dropped phones don't count)
	const online = onlinePlayerIds(context);
	broadcastToRole(context, 'host', {
		type: 'playerAnswered',
		playerId,
		answeredCount: state.answers.length,
		totalPlayers: activePlayerCount(state, online),
	});

	// Auto-advance to reveal once everyone still connected has answered (after a short delay)
	if (state.answers.length === state.players.length || allOnlineAnswered(state, online)) {
		await scheduleEarlyReveal(context, state);
	}
}

async function scheduleEarlyReveal(context: HandlerContext, state: GameState): Promise<void> {
	const elapsed = Date.now() - state.questionStartTime;
	const remainingTime = timeLimitOf(state) - elapsed;
	const delay = Math.min(ALL_ANSWERED_DELAY_MS, Math.max(0, remainingTime));
	await context.setAlarm(Date.now() + delay);
}

/**
 * A phone connected again or went away. Updates the host (grey name in the lobby, "online X of N",
 * the answered total) and closes the question early when the phones still connected have all answered.
 * `closing` is the socket that is going away, when called from webSocketClose.
 */
export async function handlePresenceChange(
	context: HandlerContext,
	getFullGameState: () => Promise<GameState | undefined>,
	closing?: WebSocket,
): Promise<void> {
	const state = await getFullGameState();
	if (!state) return;
	if (state.phase === 'LOBBY') {
		broadcastLobbyUpdate(context, state, closing);
		return;
	}
	if (state.phase.startsWith('END')) return;
	broadcastPresence(context, state, closing);
	if (state.phase === 'QUESTION:ANSWERING' && allOnlineAnswered(state, onlinePlayerIds(context, closing))) {
		await scheduleEarlyReveal(context, state);
	}
}

/**
 * Handle host removing a player from the lobby.
 */
export async function handleRemovePlayer(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	playerId: string,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	if (attachment.role !== 'host') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ONLY_HOST_CAN_REMOVE) });
		return;
	}

	const state = await getFullGameState();
	if (!state || state.phase !== 'LOBBY') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_NOT_IN_LOBBY) });
		return;
	}

	const playerIndex = state.players.findIndex((p) => p.id === playerId);
	if (playerIndex === -1) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.PLAYER_NOT_FOUND) });
		return;
	}

	// Remove player from state
	state.players.splice(playerIndex, 1);
	await context.storage.put('game_state', state);

	// Send kicked message to the removed player's WebSocket and close it
	const sockets = context.getWebSockets();
	for (const socket of sockets) {
		const socketAttachment = getAttachment(socket);
		if (socketAttachment?.role === 'player' && socketAttachment.playerId === playerId) {
			sendMessage(socket, { type: 'kicked', reason: 'You have been removed from the game' });
			socket.close(4000, 'Removed by host');
		}
	}

	// Broadcast updated lobby to remaining clients
	broadcastLobbyUpdate(context, state);
}

/**
 * Handle player sending an emoji reaction.
 */
export async function handleSendEmoji(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	emoji: EmojiReaction,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	if (attachment.role !== 'player' || !attachment.playerId) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ONLY_PLAYERS_CAN_SEND_EMOJI) });
		return;
	}

	const state = await getFullGameState();
	if (!state) return;
	if (!phaseAllowsEmoji[state.phase]) {
		return;
	}

	// Broadcast emoji to host only
	broadcastToRole(context, 'host', {
		type: 'emojiReceived',
		emoji,
		playerId: attachment.playerId,
	});
}

/**
 * Advance the game state to the reveal phase.
 */
/**
 * Keep the game's record in the host's store (for pre-test and post-test reports).
 * A failure here must never stop the game.
 */
async function saveResultRecord(state: GameState, finished: boolean): Promise<void> {
	if (!state.hostUserId) return;
	try {
		const store = exports.UserStoreDurableObject.getByName(`user:${state.hostUserId}`);
		await store.saveGameResult(buildGameResult(state, state.currentQuestionIndex + 1, finished));
	} catch (error) {
		console.error('[results] save failed', error);
	}
}

export async function advanceToReveal(context: HandlerContext, state: GameState): Promise<void> {
	processAnswersAndUpdateScores(state);
	recordQuestionPicks(state);
	state.phase = gamePhaseMachine.transition(state.phase, 'ALL_ANSWERED');
	state.phaseVersion++;
	state.phaseEnteredAt = Date.now();
	await context.storage.put('game_state', state);

	// Broadcast reveal with appropriate data for each role
	broadcastReveal(context, state);
	await saveResultRecord(state, false);
}

/**
 * Handle host advancing to the next game state.
 * The phaseVersion parameter ensures the host is advancing from the phase they are currently seeing.
 * If the server's phaseVersion doesn't match, the request is stale (e.g. duplicate click) and is rejected.
 */
export async function handleNextState(
	context: HandlerContext,
	ws: WebSocket,
	attachment: WebSocketAttachment,
	phaseVersion: number,
	getFullGameState: () => Promise<GameState | undefined>,
): Promise<void> {
	if (attachment.role !== 'host') {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.ONLY_HOST_CAN_ADVANCE) });
		return;
	}

	const state = await getFullGameState();
	if (!state) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.GAME_NOT_FOUND) });
		return;
	}

	// Reject stale nextState requests: the host's phaseVersion must match the server's.
	// This prevents double-clicks or delayed messages from skipping phases.
	if (state.phaseVersion !== phaseVersion) {
		sendMessage(ws, { type: 'error', ...createError(ErrorCode.STALE_STATE_TRANSITION) });
		return;
	}

	switch (state.phase) {
		case 'QUESTION:ANSWERING': {
			await advanceToReveal(context, state);
			break;
		}
		case 'REVEAL': {
			// After revealing the final question, skip the LEADERBOARD phase
			// and go straight to END_INTRO to show the podium screen without spoilers.
			const isLastQuestion = state.currentQuestionIndex >= state.questions.length - 1;
			const event: GamePhaseEvent = isLastQuestion ? 'REVEAL_FINAL' : 'REVEAL_NEXT';
			state.phase = gamePhaseMachine.transition(state.phase, event);
			state.phaseVersion++;
			state.phaseEnteredAt = Date.now();
			state.players.sort((a, b) => b.score - a.score);
			await context.storage.put('game_state', state);
			if (isLastQuestion) {
				broadcastGameEnd(context, state, false);
				// Schedule transition to END_REVEALED after intro animation
				await context.setAlarm(Date.now() + END_REVEAL_DELAY_MS);
				await saveResultRecord(state, true);
			} else {
				broadcastLeaderboard(context, state);
			}
			break;
		}
		case 'LEADERBOARD': {
			const hasMoreQuestions = state.currentQuestionIndex < state.questions.length - 1;
			if (hasMoreQuestions) {
				state.currentQuestionIndex++;
				state.answers = [];
				for (const p of state.players) p.answered = false;
				// Check if next question has modifiers
				if (questionHasModifiers(state)) {
					// Go through QUESTION_MODIFIER before QUESTION_READING
					state.phase = 'QUESTION_MODIFIER';
					state.phaseVersion++;
					state.phaseEnteredAt = Date.now();
					await context.storage.put('game_state', state);
					broadcastQuestionModifier(context, state);
					// Schedule automatic transition to QUESTION_READING after modifier display
					await context.setAlarm(Date.now() + QUESTION_MODIFIER_DURATION_MS);
				} else {
					state.phase = gamePhaseMachine.transition(state.phase, 'NEXT_QUESTION');
					state.phaseVersion++;
					state.phaseEnteredAt = Date.now();
					await context.storage.put('game_state', state);
					broadcastQuestionStart(context, state);
					// Schedule transition to QUESTION_ANSWERING after reading period
					await context.setAlarm(Date.now() + QUESTION_READING_MS);
				}
			} else {
				state.phase = gamePhaseMachine.transition(state.phase, 'LEADERBOARD_FINAL');
				state.phaseVersion++;
				state.phaseEnteredAt = Date.now();
				await context.storage.put('game_state', state);
				broadcastGameEnd(context, state, false);
				// Schedule transition to END_REVEALED after intro animation
				await context.setAlarm(Date.now() + END_REVEAL_DELAY_MS);
			}
			break;
		}
		case 'LOBBY':
		case 'GET_READY':
		case 'QUESTION_MODIFIER':
		case 'QUESTION:READING':
		case 'END:INTRO':
		case 'END:REVEALED': {
			break;
		}
		default: {
			const _exhaustiveCheck: never = state.phase;
			sendMessage(ws, { type: 'error', ...createError(ErrorCode.INVALID_STATE_TRANSITION) });
			return _exhaustiveCheck;
		}
	}
}
