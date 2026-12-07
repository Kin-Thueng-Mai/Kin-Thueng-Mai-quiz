import { QUESTION_TIME_LIMIT_MS } from './constants';

import type { Answer, GameResult, GameState, Player } from '@shared/types';

/**
 * Score calculation result for a single answer.
 */
export interface ScoreResult {
	isCorrect: boolean;
	score: number;
}

/**
 * Calculate the score for a single answer.
 * Uses a time-based scoring formula where faster answers get more points.
 *
 * @param answer - The player's answer
 * @param correctAnswerIndex - The correct answer index for the question
 * @param isDoublePoints - Whether the question has double points enabled
 * @returns Score result with correctness and points earned
 * @internal Exported for testing only.
 */
export function calculateAnswerScore(
	answer: Answer,
	correctAnswerIndex: number,
	isDoublePoints: boolean = false,
	timeLimitMs: number = QUESTION_TIME_LIMIT_MS,
): ScoreResult {
	const isCorrect = correctAnswerIndex === answer.answerIndex;

	if (!isCorrect) {
		return { isCorrect: false, score: 0 };
	}

	const pointMultiplier = isDoublePoints ? 2 : 1;
	const timeFactor = 1 - answer.time / (timeLimitMs * 2);
	// Round first, then multiply, so a double-points answer is exactly twice the normal score
	const score = Math.floor(1000 * timeFactor) * pointMultiplier;

	return { isCorrect: true, score };
}

/**
 * Process all answers for the current question and update player scores.
 * Mutates the state's players array and answers array with score data.
 *
 * @param state - The game state to update
 */
export function processAnswersAndUpdateScores(state: GameState): void {
	const currentQuestion = state.questions[state.currentQuestionIndex];

	for (const answer of state.answers) {
		// Skip answers that have already been scored (idempotency guard)
		if (answer.score !== undefined) continue;

		const player = state.players.find((p: Player) => p.id === answer.playerId);
		if (player) {
			const result = calculateAnswerScore(answer, currentQuestion.correctAnswerIndex, currentQuestion.isDoublePoints, state.timeLimitMs);
			player.score += result.score;
			answer.isCorrect = result.isCorrect;
			answer.score = result.score;
		}
	}
}

/**
 * Build a sorted leaderboard from the current player list.
 *
 * @param players - The players array from game state
 * @returns Sorted leaderboard with rank information
 */
export function buildLeaderboard(players: Player[]): { id: string; name: string; avatar?: string; score: number; rank: number }[] {
	return [...players]
		.toSorted((a, b) => b.score - a.score)
		.map((p, index) => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score, rank: index + 1 }));
}

/**
 * Note which option each player picked for the current question (null when they did not answer).
 * Safe to call more than once for the same question.
 */
export function recordQuestionPicks(state: GameState): void {
	const questionIndex = state.currentQuestionIndex;
	for (const player of state.players) {
		const picks = player.picks ?? [];
		const answer = state.answers.find((a) => a.playerId === player.id);
		// eslint-disable-next-line unicorn/no-null -- picks are stored as JSON, where a missing answer is null
		picks[questionIndex] = answer ? answer.answerIndex : null;
		player.picks = picks;
	}
}

/**
 * Build the saved record of a game from its state.
 * `questionsDone` counts the questions revealed so far.
 */
export function buildGameResult(state: GameState, questionsDone: number, finished: boolean): GameResult {
	const createdAt = state.createdAt ?? Date.now();
	const questions = state.questions.slice(0, questionsDone);
	return {
		id: `${state.id}-${createdAt}`,
		roomCode: state.id,
		quizTitle: state.quizTitle ?? 'ชุดคำถาม',
		testType: state.testType ?? 'practice',
		createdAt,
		updatedAt: Date.now(),
		finished,
		questionsDone,
		questions: questions.map((q) => ({ text: q.text, options: q.options, correctAnswerIndex: q.correctAnswerIndex })),
		players: state.players
			.map((player) => {
				// eslint-disable-next-line unicorn/no-null -- picks are stored as JSON, where a missing answer is null
				const picks = Array.from({ length: questionsDone }, (_, index) => player.picks?.[index] ?? null);
				return {
					name: player.name,
					score: player.score,
					correct: picks.filter((pick, index) => pick !== null && pick === questions[index].correctAnswerIndex).length,
					answered: picks.filter((pick) => pick !== null).length,
					picks,
				};
			})
			.toSorted((a, b) => b.correct - a.correct || b.score - a.score),
	};
}
