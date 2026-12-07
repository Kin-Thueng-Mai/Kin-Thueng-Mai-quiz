import type { ErrorCodeType } from './errors';

export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
}

// ============ SSE Event Types ============

export type GenerationStatus = {
	stage: 'researching' | 'reading_docs' | 'searching_web' | 'generating';
	detail?: string;
};

export type QuizGenerateSSEEvent =
	{ event: 'status'; data: GenerationStatus } | { event: 'complete'; data: ApiResponse<Quiz> } | { event: 'error'; data: ApiResponse };
export interface Question {
	text: string;
	options: string[];
	correctAnswerIndex: number;
	isDoublePoints?: boolean;
	backgroundImage?: string;
	/** Short "why" shown to everyone after the answer is revealed */
	explanation?: string;
}
export interface Player {
	id: string;
	name: string;
	score: number;
	answered: boolean;
	/** Food picture id (shared/avatars.ts) */
	avatar?: string;
	/** Secure token for session reconnection - never shared with other players */
	token?: string;
	/** Option picked for each question (null = no answer), kept for the results record */
	picks?: (number | null)[];
}
export interface Answer {
	playerId: string;
	answerIndex: number;
	time: number; // Time in ms from question start
	isCorrect?: boolean;
	score?: number;
}
/**
 * Game phases use colon-separated names to encode grouping.
 * Phases sharing the same prefix before `:` belong to the same logical screen
 * (e.g. `'QUESTION:READING'` and `'QUESTION:ANSWERING'` are both part of the `'QUESTION'` group).
 * Use {@link phaseGroup} to extract the group from a phase.
 */
export type GamePhase =
	| 'LOBBY'
	| 'GET_READY'
	| 'QUESTION_MODIFIER'
	| 'QUESTION:READING'
	| 'QUESTION:ANSWERING'
	| 'REVEAL'
	| 'LEADERBOARD'
	| 'END:INTRO'
	| 'END:REVEALED';

/** Return the logical group for a phase (the part before `:`, or the whole string). */
export function phaseGroup(phase: GamePhase): string {
	const index = phase.indexOf(':');
	return index === -1 ? phase : phase.slice(0, index);
}

// Question modifiers that can be applied
export type QuestionModifier = 'doublePoints';
export interface GameState {
	id: string;
	pin: string;
	phase: GamePhase;
	/** Monotonically increasing version number, incremented on every phase change. Used to reject stale nextState requests. */
	phaseVersion: number;
	players: Player[];
	questions: Question[];
	currentQuestionIndex: number;
	/** Server-side timestamp (ms) when the answering period began. Used for scoring only. */
	questionStartTime: number;
	/** Server-side timestamp (ms) when the current phase was entered. Used for alarm re-scheduling on reconnection. */
	phaseEnteredAt: number;
	answers: Answer[];
	hostSecret?: string;
	/** Answering time per question, picked by the host. */
	timeLimitMs?: number;
	/** Who opened the room: their results record is kept in this user's store. */
	hostUserId?: string;
	quizTitle?: string;
	testType?: TestType;
	createdAt?: number;
}

/** Kind of test a game is used for. */
export type TestType = 'pre' | 'post' | 'practice';

/** One player's line in a saved result. */
export interface GameResultPlayer {
	name: string;
	score: number;
	correct: number;
	answered: number;
	picks: (number | null)[];
}

/** Saved record of one game, for pre-test and post-test reports. */
export interface GameResult {
	id: string;
	roomCode: string;
	quizTitle: string;
	testType: TestType;
	createdAt: number;
	updatedAt: number;
	finished: boolean;
	/** Questions revealed so far. */
	questionsDone: number;
	questions: { text: string; options: string[]; correctAnswerIndex: number }[];
	players: GameResultPlayer[];
}

/** Short line for the results list. */
export type GameResultSummary = Omit<GameResult, 'questions' | 'players'> & { playerCount: number; averageCorrect: number };
export interface Quiz {
	id: string;
	title: string;
	questions: Question[];
	type?: 'predefined' | 'custom';
}

// ============ WebSocket Message Types ============

export type ClientRole = 'host' | 'player';

// Emoji reactions players can send
export type EmojiReaction = '❤️' | '😂' | '🤔' | '🎉';
export const EMOJI_REACTIONS: EmojiReaction[] = ['❤️', '😂', '🤔', '🎉'];

// Client -> Server Messages
export type ClientMessage =
	| { type: 'connect'; role: 'host'; gameId: string; hostSecret: string }
	| { type: 'connect'; role: 'player'; gameId: string; playerId?: string; playerToken?: string; nickname?: string }
	| { type: 'join'; nickname: string; avatar?: string }
	| { type: 'startGame' }
	| { type: 'submitAnswer'; answerIndex: number }
	| { type: 'nextState'; phaseVersion: number }
	| { type: 'sendEmoji'; emoji: EmojiReaction }
	| { type: 'removePlayer'; playerId: string };

// Server -> Client Messages
export type ServerMessage =
	| { type: 'connected'; role: ClientRole; playerId?: string; playerToken?: string }
	| { type: 'error'; code: ErrorCodeType; message: string }
	| {
			type: 'lobbyUpdate';
			/** offline: the phone has no open connection right now (closed the page or lost signal) */
			players: { id: string; name: string; avatar?: string; offline?: boolean }[];
			/** Players in the room; phones get only this number (players is empty for them) */
			playerCount?: number;
			/** Players with an open connection; host only */
			onlineCount?: number;
			pin: string;
			gameId: string;
			phaseVersion: number;
	  }
	| { type: 'getReady'; countdownMs: number; totalQuestions: number; preloadBackgroundImage?: string; phaseVersion: number }
	| {
			type: 'questionModifier';
			questionIndex: number;
			totalQuestions: number;
			modifiers: QuestionModifier[];
			phaseVersion: number;
	  }
	| {
			type: 'questionStart';
			questionIndex: number;
			totalQuestions: number;
			questionText: string;
			options: string[];
			timeLimitMs: number;
			readingDurationMs: number;
			isDoublePoints?: boolean;
			backgroundImage?: string;
			preloadBackgroundImage?: string;
			phaseVersion: number;
	  }
	| { type: 'readingEnd'; timeLimitMs: number; phaseVersion: number }
	| { type: 'answerReceived'; answerIndex: number }
	/** totalPlayers counts players still in play: online now, or already answered this question */
	| { type: 'playerAnswered'; playerId: string; answeredCount: number; totalPlayers: number }
	/** Host only: someone dropped or came back during the game */
	| { type: 'presence'; onlineCount: number; activePlayers: number }
	| {
			type: 'reveal';
			correctAnswerIndex: number;
			playerResult?: { isCorrect: boolean; score: number; answerIndex: number };
			answerCounts: number[]; // count per option for host display
			questionText: string;
			explanation?: string;
			options: string[];
			phaseVersion: number;
	  }
	| {
			type: 'leaderboard';
			leaderboard: { id: string; name: string; avatar?: string; score: number; rank: number }[];
			isLastQuestion: boolean;
			phaseVersion: number;
	  }
	| {
			type: 'gameEnd';
			finalLeaderboard: { id: string; name: string; avatar?: string; score: number; rank: number }[];
			revealed: boolean;
			phaseVersion: number;
	  }
	| { type: 'playerJoined'; player: { id: string; name: string; avatar?: string } }
	| { type: 'kicked'; reason: string }
	| { type: 'emojiReceived'; emoji: EmojiReaction; playerId: string };
