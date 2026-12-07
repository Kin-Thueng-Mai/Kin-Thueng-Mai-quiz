import type { GameResult, TestType } from './types';

export const TEST_TYPE_LABEL: Record<TestType, string> = { pre: 'ก่อนอบรม', post: 'หลังอบรม', practice: 'เล่นทั่วไป' };

const LETTERS = ['ก', 'ข', 'ค', 'ง'];

/** Same person if the names match after trimming and joining spaces (case ignored). */
export function normalizeName(name: string): string {
	return name.replaceAll(/\s+/g, ' ').trim().toLowerCase();
}

function escapeCsv(value: string | number): string {
	const text = String(value);
	return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** CSV text with a BOM so Excel opens Thai correctly. */
export function toCsv(rows: (string | number)[][]): string {
	return '﻿' + rows.map((row) => row.map((value) => escapeCsv(value)).join(',')).join('\r\n');
}

export function percent(part: number, whole: number): number {
	return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** One row per player: rank, name, correct count, percent, game points, then each answer. */
export function resultRows(result: GameResult): (string | number)[][] {
	const total = result.questionsDone;
	const header = ['ลำดับ', 'ชื่อ-นามสกุล', 'ตอบถูก', 'จำนวนข้อ', 'ร้อยละ', 'คะแนนเกม', ...result.questions.map((_, index) => `ข้อ ${index + 1}`)];
	const rows = result.players.map((player, index) => [
		index + 1,
		player.name,
		player.correct,
		total,
		percent(player.correct, total),
		player.score,
		...player.picks.map((pick, q) => {
			if (pick === null) return 'ไม่ตอบ';
			return `${LETTERS[pick] ?? pick + 1} ${pick === result.questions[q]?.correctAnswerIndex ? 'ถูก' : 'ผิด'}`;
		}),
	]);
	return [header, ...rows];
}

/** How many players got each question right. */
export function questionStats(result: GameResult): { index: number; text: string; correct: number; answered: number }[] {
	return result.questions.map((question, index) => {
		// eslint-disable-next-line unicorn/no-null -- picks are stored as JSON, where a missing answer is null
		const picks = result.players.map((player) => player.picks[index] ?? null);
		return {
			index,
			text: question.text,
			correct: picks.filter((pick) => pick === question.correctAnswerIndex).length,
			answered: picks.filter((pick) => pick !== null).length,
		};
	});
}

export interface CompareRow {
	name: string;
	pre?: number;
	post?: number;
	/** post minus pre, in percent points, when both exist */
	change?: number;
}

/** Match players of a pre-test and a post-test by name; scores are percent correct. */
export function compareResults(pre: GameResult, post: GameResult): CompareRow[] {
	const rows = new Map<string, CompareRow>();
	for (const player of pre.players) {
		rows.set(normalizeName(player.name), { name: player.name, pre: percent(player.correct, pre.questionsDone) });
	}
	for (const player of post.players) {
		const key = normalizeName(player.name);
		const row = rows.get(key) ?? { name: player.name };
		row.post = percent(player.correct, post.questionsDone);
		rows.set(key, row);
	}
	return [...rows.values()]
		.map((row) => ({ ...row, change: row.pre !== undefined && row.post !== undefined ? row.post - row.pre : undefined }))
		.toSorted((a, b) => a.name.localeCompare(b.name, 'th'));
}

export function compareRows(rows: CompareRow[]): (string | number)[][] {
	return [
		['ชื่อ-นามสกุล', 'ก่อนอบรม (ร้อยละ)', 'หลังอบรม (ร้อยละ)', 'เปลี่ยนแปลง'],
		...rows.map((row) => [row.name, row.pre ?? 'ไม่ได้ทำ', row.post ?? 'ไม่ได้ทำ', row.change === undefined ? '' : row.change]),
	];
}
