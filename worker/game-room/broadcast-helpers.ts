import { serializeMessage } from '@shared/ws-messages';

import {
	buildGameEndMessage,
	buildGetReadyMessage,
	buildLeaderboardMessage,
	buildLobbyMessage,
	buildPlayerLobbyMessage,
	buildQuestionMessage,
	buildQuestionModifierMessage,
	buildReadingEndMessage,
	buildRevealMessage,
} from '../game';
import { getAttachment } from './types';

import type { ClientRole, GameState, ServerMessage } from '@shared/types';

/**
 * Context interface for broadcast operations.
 * Provides access to WebSockets and environment.
 */
export interface BroadcastContext {
	getWebSockets: () => WebSocket[];
	env: Env;
}

/**
 * Send a message to a single WebSocket connection.
 */
export function sendMessage(ws: WebSocket, message: ServerMessage): void {
	try {
		ws.send(serializeMessage(message));
	} catch (error) {
		console.error('Failed to send message:', error);
	}
}

/**
 * Send an already-serialized message. Broadcasts serialize once and reuse the string,
 * which keeps a 150-player lobby from re-encoding the same player list per socket.
 */
function sendSerialized(ws: WebSocket, payload: string): void {
	try {
		ws.send(payload);
	} catch (error) {
		console.error('Failed to send message:', error);
	}
}

/**
 * Broadcast a message to all authenticated WebSocket connections.
 */
function broadcastToAll(context: BroadcastContext, message: ServerMessage): void {
	const payload = serializeMessage(message);
	const sockets = context.getWebSockets();
	for (const ws of sockets) {
		const attachment = getAttachment(ws);
		if (attachment?.authenticated) {
			sendSerialized(ws, payload);
		}
	}
}

/**
 * Broadcast a message to all authenticated WebSocket connections with a specific role.
 */
export function broadcastToRole(context: BroadcastContext, role: ClientRole, message: ServerMessage): void {
	const payload = serializeMessage(message);
	const sockets = context.getWebSockets();
	for (const ws of sockets) {
		const attachment = getAttachment(ws);
		if (attachment?.authenticated && attachment.role === role) {
			sendSerialized(ws, payload);
		}
	}
}

const DEFAULT_GET_READY_COUNTDOWN_MS = 6000;

/**
 * Get the GET_READY countdown duration from environment.
 */
export function getReadyCountdownMs(environment: Env): number {
	const parsed = Number.parseInt(String(environment.GET_READY_COUNTDOWN_MS), 10);
	return Number.isNaN(parsed) ? DEFAULT_GET_READY_COUNTDOWN_MS : parsed;
}

/**
 * Ids of joined players that have an open socket. `closing` is left out on purpose:
 * inside webSocketClose the socket that is going away can still be listed.
 */
export function onlinePlayerIds(context: BroadcastContext, closing?: WebSocket): Set<string> {
	const online = new Set<string>();
	for (const ws of context.getWebSockets()) {
		// A socket that is already closing is gone, even before its close event has run
		if (ws === closing || ws.readyState !== WebSocket.OPEN) continue;
		const attachment = getAttachment(ws);
		if (attachment?.authenticated && attachment.role === 'player' && attachment.playerId) online.add(attachment.playerId);
	}
	return online;
}

/**
 * Players still in play for the current question: online now, or already answered.
 * Someone who answered and then dropped still counts, so "answered X of N" never goes over N.
 */
export function activePlayerCount(state: GameState, online: ReadonlySet<string>): number {
	const answered = new Set(state.answers.map((answer) => answer.playerId));
	return state.players.filter((player) => online.has(player.id) || answered.has(player.id)).length;
}

/**
 * Everyone still online has answered, so the question can close early.
 * Needs at least one online player: if a Wi-Fi drop takes the whole room away,
 * the question keeps its timer and the phones can come back and answer.
 */
export function allOnlineAnswered(state: GameState, online: ReadonlySet<string>): boolean {
	const answered = new Set(state.answers.map((answer) => answer.playerId));
	const onlinePlayers = state.players.filter((player) => online.has(player.id));
	return onlinePlayers.length > 0 && onlinePlayers.every((player) => answered.has(player.id));
}

/**
 * Tell the host how many phones are connected, during the game.
 */
export function broadcastPresence(context: BroadcastContext, state: GameState, closing?: WebSocket): void {
	const online = onlinePlayerIds(context, closing);
	broadcastToRole(context, 'host', {
		type: 'presence',
		onlineCount: state.players.filter((player) => online.has(player.id)).length,
		activePlayers: activePlayerCount(state, online),
	});
}

/**
 * Broadcast lobby update to all connected clients.
 */
export function broadcastLobbyUpdate(context: BroadcastContext, state: GameState, closing?: WebSocket): void {
	// One pass over the sockets: this runs on every join, so a 400-person room reads each attachment once, not twice.
	const hostPayload = serializeMessage(buildLobbyMessage(state, onlinePlayerIds(context, closing)));
	const playerPayload = serializeMessage(buildPlayerLobbyMessage(state));
	for (const ws of context.getWebSockets()) {
		if (ws === closing) continue;
		const attachment = getAttachment(ws);
		if (!attachment?.authenticated) continue;
		sendSerialized(ws, attachment.role === 'host' ? hostPayload : playerPayload);
	}
}

/**
 * Broadcast get ready message to all clients.
 */
export function broadcastGetReady(context: BroadcastContext, state: GameState): void {
	broadcastToAll(context, buildGetReadyMessage(state, getReadyCountdownMs(context.env)));
}

/**
 * Broadcast question modifier message to all clients.
 */
export function broadcastQuestionModifier(context: BroadcastContext, state: GameState): void {
	broadcastToAll(context, buildQuestionModifierMessage(state));
}

/**
 * Broadcast question start message to all clients.
 */
export function broadcastQuestionStart(context: BroadcastContext, state: GameState): void {
	broadcastToAll(context, buildQuestionMessage(state));
	// The host's "answered X of N" starts from the phones connected now, not everyone who ever joined.
	broadcastPresence(context, state);
}

/**
 * Broadcast reading end message to all clients.
 * Signals the transition from QUESTION_READING to QUESTION_ANSWERING.
 */
export function broadcastReadingEnd(context: BroadcastContext, state: GameState, remainingTimeLimitMs?: number): void {
	broadcastToAll(context, buildReadingEndMessage(state, remainingTimeLimitMs));
}

/**
 * Broadcast reveal message with appropriate data for each role.
 */
export function broadcastReveal(context: BroadcastContext, state: GameState): void {
	// Send to host (no player-specific result)
	broadcastToRole(context, 'host', buildRevealMessage(state));

	// Send to each player with their individual result
	const sockets = context.getWebSockets();
	for (const ws of sockets) {
		const attachment = getAttachment(ws);
		if (attachment?.authenticated && attachment.role === 'player' && attachment.playerId) {
			sendMessage(ws, buildRevealMessage(state, attachment.playerId));
		}
	}
}

/**
 * Broadcast leaderboard message to all clients.
 */
export function broadcastLeaderboard(context: BroadcastContext, state: GameState): void {
	broadcastToAll(context, buildLeaderboardMessage(state));
}

/**
 * Broadcast game end message to all clients.
 */
export function broadcastGameEnd(context: BroadcastContext, state: GameState, revealed: boolean): void {
	broadcastToAll(context, buildGameEndMessage(state, revealed));
}
