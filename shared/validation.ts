import { z } from 'zod';

import { ERROR_CODE_VALUES } from './errors';
import { EMOJI_REACTIONS } from './types';

// ============ Validation Constants ============
export const LIMITS = {
	NICKNAME_MIN: 1,
	NICKNAME_MAX: 60,
	QUIZ_TITLE_MIN: 1,
	QUIZ_TITLE_MAX: 100,
	QUESTION_TEXT_MIN: 1,
	QUESTION_TEXT_MAX: 200,
	OPTION_TEXT_MIN: 1,
	OPTION_TEXT_MAX: 100,
	EXPLANATION_MAX: 300,
	OPTIONS_MIN: 2,
	OPTIONS_MAX: 4,
	QUESTIONS_MIN: 1,
	QUESTIONS_MAX: 20,
	AI_PROMPT_MIN: 3,
	AI_PROMPT_MAX: 300,
	AI_NUM_QUESTIONS_MIN: 1,
	AI_NUM_QUESTIONS_MAX: 10,
	AI_IMAGE_PROMPT_MIN: 1,
	AI_IMAGE_PROMPT_MAX: 100,
	MAX_QUIZZES_PER_USER: 40,
} as const;

// ============ Base Schemas ============

/**
 * Player nickname validation
 */
export const nicknameSchema = z
	.string()
	.trim()
	.min(LIMITS.NICKNAME_MIN, 'กรอกชื่อ-นามสกุล')
	.max(LIMITS.NICKNAME_MAX, `ชื่อ-นามสกุลยาวได้ไม่เกิน ${LIMITS.NICKNAME_MAX} ตัวอักษร`)
	// Real full names: letters, spaces, dot, dash (no profanity filter, it can block real surnames)
	.regex(/^[\p{L}\p{M}\p{N}\s._-]+$/u, 'ชื่อใช้ได้เฉพาะตัวอักษร ตัวเลข เว้นวรรค จุด และขีด');

/**
 * Quiz title validation
 */
const quizTitleSchema = z
	.string()
	.trim()
	.min(LIMITS.QUIZ_TITLE_MIN, 'ตั้งชื่อชุดคำถาม')
	.max(LIMITS.QUIZ_TITLE_MAX, `ชื่อชุดคำถามยาวได้ไม่เกิน ${LIMITS.QUIZ_TITLE_MAX} ตัวอักษร`);

/**
 * Question text validation
 */
const questionTextSchema = z
	.string()
	.trim()
	.min(LIMITS.QUESTION_TEXT_MIN, 'พิมพ์คำถาม')
	.max(LIMITS.QUESTION_TEXT_MAX, `คำถามยาวได้ไม่เกิน ${LIMITS.QUESTION_TEXT_MAX} ตัวอักษร`);

/**
 * Option text validation
 */
const optionTextSchema = z
	.string()
	.trim()
	.min(LIMITS.OPTION_TEXT_MIN, 'พิมพ์ตัวเลือก')
	.max(LIMITS.OPTION_TEXT_MAX, `ตัวเลือกยาวได้ไม่เกิน ${LIMITS.OPTION_TEXT_MAX} ตัวอักษร`);

/**
 * Explanation shown after the answer is revealed (the "learn" part of each question)
 */
const explanationSchema = z.string().trim().max(LIMITS.EXPLANATION_MAX, `คำอธิบายยาวได้ไม่เกิน ${LIMITS.EXPLANATION_MAX} ตัวอักษร`).optional();

/**
 * Option object schema for form input (useFieldArray requires objects)
 */
const optionFormSchema = z.object({
	value: optionTextSchema,
});

/**
 * AI prompt validation
 */
export const aiPromptSchema = z
	.string()
	.trim()
	.min(LIMITS.AI_PROMPT_MIN, `พิมพ์หัวข้ออย่างน้อย ${LIMITS.AI_PROMPT_MIN} ตัวอักษร`)
	.max(LIMITS.AI_PROMPT_MAX, `หัวข้อยาวได้ไม่เกิน ${LIMITS.AI_PROMPT_MAX} ตัวอักษร`);

/**
 * AI image prompt validation
 */
export const imagePromptSchema = z
	.string()
	.trim()
	.min(LIMITS.AI_IMAGE_PROMPT_MIN, 'พิมพ์คำอธิบายรูป')
	.max(LIMITS.AI_IMAGE_PROMPT_MAX, `คำอธิบายรูปยาวได้ไม่เกิน ${LIMITS.AI_IMAGE_PROMPT_MAX} ตัวอักษร`);

/**
 * Number of questions for AI generation
 */
const aiNumberQuestionsSchema = z
	.number()
	.int()
	.min(LIMITS.AI_NUM_QUESTIONS_MIN, `สร้างได้อย่างน้อย ${LIMITS.AI_NUM_QUESTIONS_MIN} ข้อ`)
	.max(LIMITS.AI_NUM_QUESTIONS_MAX, `สร้างได้ไม่เกิน ${LIMITS.AI_NUM_QUESTIONS_MAX} ข้อ`);

// ============ Composite Schemas ============

/**
 * Single question schema (used in quiz editor form)
 */
const questionSchema = z.object({
	text: questionTextSchema,
	options: z
		.array(optionTextSchema)
		.min(LIMITS.OPTIONS_MIN, `A question must have at least ${LIMITS.OPTIONS_MIN} options`)
		.max(LIMITS.OPTIONS_MAX, `A question can have at most ${LIMITS.OPTIONS_MAX} options`),
	correctAnswerIndex: z.number().int().min(0),
	isDoublePoints: z.boolean().optional(),
	backgroundImage: z.string().optional(),
	explanation: explanationSchema,
});

/**
 * Question schema for form input (correctAnswerIndex as string for radio buttons, options as objects for useFieldArray)
 */
const questionFormSchema = z.object({
	text: questionTextSchema,
	options: z
		.array(optionFormSchema)
		.min(LIMITS.OPTIONS_MIN, `A question must have at least ${LIMITS.OPTIONS_MIN} options`)
		.max(LIMITS.OPTIONS_MAX, `A question can have at most ${LIMITS.OPTIONS_MAX} options`),
	correctAnswerIndex: z.string().min(1, 'A correct answer must be selected'),
	isDoublePoints: z.boolean().optional(),
	backgroundImage: z.string().optional(),
	explanation: explanationSchema,
});

/**
 * Full quiz schema (for API/storage)
 */
export const quizSchema = z.object({
	id: z.string().optional(),
	title: quizTitleSchema,
	questions: z
		.array(questionSchema)
		.min(LIMITS.QUESTIONS_MIN, `A quiz must have at least ${LIMITS.QUESTIONS_MIN} question`)
		.max(LIMITS.QUESTIONS_MAX, `A quiz can have at most ${LIMITS.QUESTIONS_MAX} questions`),
});

/**
 * Quiz form schema (for quiz editor)
 */
export const quizFormSchema = z.object({
	title: quizTitleSchema,
	questions: z
		.array(questionFormSchema)
		.min(LIMITS.QUESTIONS_MIN, `A quiz must have at least ${LIMITS.QUESTIONS_MIN} question`)
		.max(LIMITS.QUESTIONS_MAX, `A quiz can have at most ${LIMITS.QUESTIONS_MAX} questions`),
});

/**
 * AI quiz generation request schema
 */
export const aiGenerateRequestSchema = z.object({
	prompt: aiPromptSchema,
	numQuestions: aiNumberQuestionsSchema.optional().default(5),
});

/**
 * Create game request schema
 */
/** Room code people type to join: digits or English letters, 3-12 long. */
const roomCodeSchema = z
	.string()
	.trim()
	.toLowerCase()
	.regex(/^[a-z0-9]{3,12}$/, 'รหัสห้องใช้ตัวเลขหรืออักษรอังกฤษ 3-12 ตัว');

export const createGameRequestSchema = z.object({
	quizId: z.string().optional(),
	/** Room code chosen by the host; a short number is made when left out. */
	code: roomCodeSchema.optional(),
	/** Seconds to answer each question. */
	timeLimitSec: z.number().int().min(5).max(120).optional(),
	/** What the game is for, so results can be compared later. */
	testType: z.enum(['pre', 'post', 'practice']).optional(),
	/** How many questions to play; left out plays the whole set. */
	questionCount: z.number().int().min(1).max(100).optional(),
	/** Random order (and a random set when questionCount is smaller than the set). */
	shuffle: z.boolean().optional(),
	/** Left out keeps the set's double-point questions; a number picks that many at random instead. */
	bonusCount: z.number().int().min(0).max(20).optional(),
});

/**
 * API Quiz schema (for response validation)
 * Enforces strict Quiz type compliance (required id, optional type)
 */
export const apiQuizSchema = quizSchema.extend({
	id: z.string(),
	type: z.enum(['predefined', 'custom']).optional(),
});

/**
 * Generation Status schema
 */
const generationStatusSchema = z.object({
	stage: z.enum(['researching', 'reading_docs', 'searching_web', 'generating']),
	detail: z.string().optional(),
});

/**
 * Quiz Generate SSE Event schema
 */
export const quizGenerateSSEEventSchema = z.discriminatedUnion('event', [
	z.object({ event: z.literal('status'), data: generationStatusSchema }),
	z.object({
		event: z.literal('complete'),
		data: z.object({
			success: z.boolean(),
			data: apiQuizSchema.optional(),
			error: z.string().optional(),
		}),
	}),
	z.object({
		event: z.literal('error'),
		data: z.object({
			success: z.boolean(),
			data: z.unknown().optional(),
			error: z.string().optional(),
		}),
	}),
]);

// ============ WebSocket Message Schemas ============

const wsConnectHostSchema = z.object({
	type: z.literal('connect'),
	role: z.literal('host'),
	gameId: z.string().min(1),
	hostSecret: z.uuid(),
});

const wsConnectPlayerSchema = z.object({
	type: z.literal('connect'),
	role: z.literal('player'),
	gameId: z.string().min(1),
	playerId: z.uuid().optional(),
	playerToken: z.uuid().optional(),
	nickname: nicknameSchema.optional(),
});

// Use union for connect messages since they share the same 'type' discriminator
// The 'role' field differentiates between host and player
const wsConnectSchema = z.union([wsConnectHostSchema, wsConnectPlayerSchema]);

/** Food picture id; unknown ids fall back to a default picture on screen */
const avatarSchema = z.string().regex(/^[a-zA-Z]{1,24}$/);

const wsJoinSchema = z.object({
	type: z.literal('join'),
	nickname: nicknameSchema,
	avatar: avatarSchema.optional(),
});

const wsSubmitAnswerSchema = z.object({
	type: z.literal('submitAnswer'),
	answerIndex: z
		.number()
		.int()
		.min(0)
		.max(LIMITS.OPTIONS_MAX - 1),
});

const wsStartGameSchema = z.object({ type: z.literal('startGame') });
const wsNextStateSchema = z.object({ type: z.literal('nextState'), phaseVersion: z.number().int().min(0) });

const wsSendEmojiSchema = z.object({
	type: z.literal('sendEmoji'),
	emoji: z.enum(EMOJI_REACTIONS),
});

const wsRemovePlayerSchema = z.object({
	type: z.literal('removePlayer'),
	playerId: z.uuid(),
});

// Use union for all messages - discriminatedUnion doesn't support duplicate discriminator values
export const wsClientMessageSchema = z.union([
	wsConnectSchema,
	wsJoinSchema,
	wsStartGameSchema,
	wsSubmitAnswerSchema,
	wsNextStateSchema,
	wsSendEmojiSchema,
	wsRemovePlayerSchema,
]);

// ============ Server -> Client Message Schemas ============

const wsConnectedSchema = z.object({
	type: z.literal('connected'),
	role: z.enum(['host', 'player']),
	playerId: z.string().optional(),
	playerToken: z.string().optional(),
});

// Use ERROR_CODE_VALUES imported from errors.ts for Zod enum

const wsErrorSchema = z.object({
	type: z.literal('error'),
	code: z.enum(ERROR_CODE_VALUES),
	message: z.string(),
});

const playerInfoSchema = z.object({
	id: z.string(),
	name: z.string(),
	avatar: z.string().optional(),
	offline: z.boolean().optional(),
});

const wsLobbyUpdateSchema = z.object({
	type: z.literal('lobbyUpdate'),
	players: z.array(playerInfoSchema),
	playerCount: z.number().int().nonnegative().optional(),
	onlineCount: z.number().int().nonnegative().optional(),
	pin: z.string(),
	gameId: z.string(),
	phaseVersion: z.number(),
});

const wsGetReadySchema = z.object({
	type: z.literal('getReady'),
	countdownMs: z.number(),
	totalQuestions: z.number(),
	preloadBackgroundImage: z.string().optional(),
	phaseVersion: z.number(),
});

const wsQuestionModifierSchema = z.object({
	type: z.literal('questionModifier'),
	questionIndex: z.number(),
	totalQuestions: z.number(),
	modifiers: z.array(z.enum(['doublePoints'])),
	phaseVersion: z.number(),
});

const wsQuestionStartSchema = z.object({
	type: z.literal('questionStart'),
	questionIndex: z.number(),
	totalQuestions: z.number(),
	questionText: z.string(),
	options: z.array(z.string()),
	timeLimitMs: z.number(),
	readingDurationMs: z.number(),
	isDoublePoints: z.boolean().optional(),
	backgroundImage: z.string().optional(),
	preloadBackgroundImage: z.string().optional(),
	phaseVersion: z.number(),
});

const wsReadingEndSchema = z.object({
	type: z.literal('readingEnd'),
	timeLimitMs: z.number(),
	phaseVersion: z.number(),
});

const wsAnswerReceivedSchema = z.object({
	type: z.literal('answerReceived'),
	answerIndex: z.number(),
});

const wsPlayerAnsweredSchema = z.object({
	type: z.literal('playerAnswered'),
	playerId: z.string(),
	answeredCount: z.number(),
	totalPlayers: z.number(),
});

const wsPresenceSchema = z.object({
	type: z.literal('presence'),
	onlineCount: z.number().int().nonnegative(),
	activePlayers: z.number().int().nonnegative(),
});

const wsRevealSchema = z.object({
	type: z.literal('reveal'),
	correctAnswerIndex: z.number(),
	playerResult: z
		.object({
			isCorrect: z.boolean(),
			score: z.number(),
			answerIndex: z.number(),
		})
		.optional(),
	answerCounts: z.array(z.number()),
	questionText: z.string(),
	explanation: z.string().optional(),
	options: z.array(z.string()),
	phaseVersion: z.number(),
});

const leaderboardEntrySchema = z.object({
	id: z.string(),
	name: z.string(),
	avatar: z.string().optional(),
	score: z.number(),
	rank: z.number(),
});

const wsLeaderboardSchema = z.object({
	type: z.literal('leaderboard'),
	leaderboard: z.array(leaderboardEntrySchema),
	isLastQuestion: z.boolean(),
	phaseVersion: z.number(),
});

const wsGameEndSchema = z.object({
	type: z.literal('gameEnd'),
	finalLeaderboard: z.array(leaderboardEntrySchema),
	revealed: z.boolean(),
	phaseVersion: z.number(),
});

const wsPlayerJoinedSchema = z.object({
	type: z.literal('playerJoined'),
	player: playerInfoSchema,
});

const wsKickedSchema = z.object({
	type: z.literal('kicked'),
	reason: z.string(),
});

const wsEmojiReceivedSchema = z.object({
	type: z.literal('emojiReceived'),
	emoji: z.enum(EMOJI_REACTIONS),
	playerId: z.string(),
});

export const wsServerMessageSchema = z.union([
	wsConnectedSchema,
	wsErrorSchema,
	wsLobbyUpdateSchema,
	wsGetReadySchema,
	wsQuestionModifierSchema,
	wsQuestionStartSchema,
	wsReadingEndSchema,
	wsAnswerReceivedSchema,
	wsPlayerAnsweredSchema,
	wsPresenceSchema,
	wsRevealSchema,
	wsLeaderboardSchema,
	wsGameEndSchema,
	wsPlayerJoinedSchema,
	wsKickedSchema,
	wsEmojiReceivedSchema,
]);

// ============ Type Exports ============

export type QuizFormInput = z.input<typeof quizFormSchema>;
