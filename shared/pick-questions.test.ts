import { describe, expect, it } from 'vitest';

import { pickQuestions } from './pick-questions';

import type { Question } from './types';

const SET: Question[] = Array.from({ length: 6 }, (_, index) => ({
	text: `ข้อ ${index + 1}`,
	options: ['ก', 'ข'],
	correctAnswerIndex: 0,
	...(index === 4 ? { isDoublePoints: true } : {}),
}));

/** A fixed sequence so the shuffle is the same every run. */
function sequence(...values: number[]): () => number {
	let index = 0;
	return () => values[index++ % values.length];
}

describe('pickQuestions', () => {
	it('plays the whole set in order with no options', () => {
		const picked = pickQuestions(SET);
		expect(picked.map((q) => q.text)).toEqual(SET.map((q) => q.text));
		expect(picked[4].isDoublePoints).toBe(true);
	});

	it('takes the first questions in order when not shuffled', () => {
		expect(pickQuestions(SET, { count: 3 }).map((q) => q.text)).toEqual(['ข้อ 1', 'ข้อ 2', 'ข้อ 3']);
	});

	it('plays all when the count is bigger than the set, and at least one', () => {
		expect(pickQuestions(SET, { count: 50 })).toHaveLength(6);
		expect(pickQuestions(SET, { count: 0 })).toHaveLength(1);
	});

	it('shuffles into a different order without losing or repeating questions', () => {
		const picked = pickQuestions(SET, { shuffle: true }, sequence(0.1, 0.9, 0.3, 0.7, 0.5));
		expect(picked.map((q) => q.text)).not.toEqual(SET.map((q) => q.text));
		expect(new Set(picked.map((q) => q.text)).size).toBe(6);
	});

	it('picks a random set of the asked size when shuffled', () => {
		const picked = pickQuestions(SET, { count: 4, shuffle: true }, sequence(0.2, 0.8, 0.4));
		expect(picked).toHaveLength(4);
		expect(new Set(picked.map((q) => q.text)).size).toBe(4);
	});

	it('keeps the double points of the questions it picked', () => {
		const picked = pickQuestions(SET, { count: 5 });
		expect(picked.filter((q) => q.isDoublePoints).map((q) => q.text)).toEqual(['ข้อ 5']);
	});

	it('replaces the set bonus with the asked number of random bonus questions', () => {
		const picked = pickQuestions(SET, { bonusCount: 2 }, sequence(0.3, 0.6, 0.9));
		expect(picked.filter((q) => q.isDoublePoints)).toHaveLength(2);
	});

	it('turns every bonus off with zero', () => {
		expect(pickQuestions(SET, { bonusCount: 0 }).some((q) => q.isDoublePoints)).toBe(false);
	});

	it('never makes more bonus questions than questions', () => {
		expect(pickQuestions(SET, { count: 2, bonusCount: 5 }).filter((q) => q.isDoublePoints)).toHaveLength(2);
	});

	it('does not change the set it was given', () => {
		pickQuestions(SET, { shuffle: true, bonusCount: 3 });
		expect(SET.map((q) => q.text)).toEqual(['ข้อ 1', 'ข้อ 2', 'ข้อ 3', 'ข้อ 4', 'ข้อ 5', 'ข้อ 6']);
		expect(SET.filter((q) => q.isDoublePoints)).toHaveLength(1);
	});
});
