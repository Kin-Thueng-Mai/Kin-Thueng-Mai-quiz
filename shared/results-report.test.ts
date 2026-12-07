import { describe, expect, it } from 'vitest';

import { compareResults, normalizeName, percent, resultRows, toCsv } from './results-report';

import type { GameResult } from './types';

function makeResult(players: { name: string; picks: (number | null)[] }[]): GameResult {
	const questions = [
		{ text: 'ข้อหนึ่ง', options: ['a', 'b'], correctAnswerIndex: 0 },
		{ text: 'ข้อสอง', options: ['a', 'b'], correctAnswerIndex: 1 },
	];
	return {
		id: 'r',
		roomCode: '123456',
		quizTitle: 'ชุดทดสอบ',
		testType: 'pre',
		createdAt: 0,
		updatedAt: 0,
		finished: true,
		questionsDone: 2,
		questions,
		players: players.map((p) => ({
			name: p.name,
			score: 0,
			picks: p.picks,
			answered: p.picks.filter((x) => x !== null).length,
			correct: p.picks.filter((x, index) => x === questions[index].correctAnswerIndex).length,
		})),
	};
}

describe('results report', () => {
	it('matches names with extra spaces', () => {
		expect(normalizeName('  สมชาย   ใจดี ')).toBe('สมชาย ใจดี');
	});

	it('compares pre and post by name, in percent', () => {
		const pre = makeResult([
			{ name: 'สมชาย ใจดี', picks: [0, 0] },
			// eslint-disable-next-line unicorn/no-null -- picks are stored as JSON, where a missing answer is null
			{ name: 'มาลี ดีใจ', picks: [null, null] },
		]);
		const post = makeResult([
			{ name: 'สมชาย  ใจดี', picks: [0, 1] },
			{ name: 'ใหม่ มาทีหลัง', picks: [0, 1] },
		]);
		const rows = compareResults(pre, post);
		const somchai = rows.find((r) => r.name.startsWith('สมชาย'));
		expect(somchai).toMatchObject({ pre: 50, post: 100, change: 50 });
		expect(rows.find((r) => r.name === 'มาลี ดีใจ')?.post).toBeUndefined();
		expect(rows.find((r) => r.name === 'ใหม่ มาทีหลัง')?.pre).toBeUndefined();
	});

	it('writes each answer as letter and right or wrong', () => {
		// eslint-disable-next-line unicorn/no-null -- picks are stored as JSON, where a missing answer is null
		const rows = resultRows(makeResult([{ name: 'ก ข', picks: [0, null] }]));
		expect(rows[1]).toEqual([1, 'ก ข', 1, 2, 50, 0, 'ก ถูก', 'ไม่ตอบ']);
	});

	it('escapes CSV and starts with a BOM', () => {
		const csv = toCsv([['a,b', 'say "hi"']]);
		expect(csv.startsWith('﻿')).toBe(true);
		expect(csv).toContain('"a,b","say ""hi"""');
		expect(percent(1, 3)).toBe(33);
	});
});
