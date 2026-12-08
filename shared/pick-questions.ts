import type { Question } from './types';

export interface PickOptions {
	/** How many questions to play; more than the set (or left out) plays them all. */
	count?: number;
	/** Random order; with a count, a random set of that many. Off: the first `count` in order. */
	shuffle?: boolean;
	/** Left out: keep the set's own double-point questions. A number: clear them and pick this many at random. */
	bonusCount?: number;
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
	const copy = [...items];
	for (let index = copy.length - 1; index > 0; index--) {
		const other = Math.floor(random() * (index + 1));
		[copy[index], copy[other]] = [copy[other], copy[index]];
	}
	return copy;
}

/** The questions for one round, from a quiz set and the host's room settings. Never changes the set itself. */
export function pickQuestions(questions: readonly Question[], options: PickOptions = {}, random: () => number = Math.random): Question[] {
	const ordered = options.shuffle ? shuffled(questions, random) : [...questions];
	const count = options.count === undefined ? ordered.length : Math.max(1, Math.min(options.count, ordered.length));
	const picked = ordered.slice(0, count).map((question) => ({ ...question }));

	if (options.bonusCount === undefined) return picked;

	const bonus = new Set(shuffled([...picked.keys()], random).slice(0, Math.max(0, options.bonusCount)));
	return picked.map((question, index) => {
		const { isDoublePoints: _old, ...rest } = question;
		return bonus.has(index) ? { ...rest, isDoublePoints: true } : rest;
	});
}
