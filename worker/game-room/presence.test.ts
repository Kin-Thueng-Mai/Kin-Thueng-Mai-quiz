import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';

import { activePlayerCount, allOnlineAnswered, onlinePlayerIds } from './broadcast-helpers';

import type { Answer, GameState } from '@shared/types';

const state = (answers: Answer[]): GameState => ({
	id: 'game',
	pin: '1234',
	phase: 'QUESTION:ANSWERING',
	phaseVersion: 1,
	players: ['p1', 'p2', 'p3'].map((id) => ({ id, name: id, score: 0, answered: false })),
	questions: [{ text: 'Q?', options: ['A', 'B'], correctAnswerIndex: 0 }],
	currentQuestionIndex: 0,
	questionStartTime: 0,
	phaseEnteredAt: 0,
	answers,
});

const answer = (playerId: string): Answer => ({ playerId, answerIndex: 0, time: 1000 });

/** A real Workers socket carrying the attachment, as the room stores it. */
const socket = (attachment: object): WebSocket => {
	const [, server] = Object.values(new WebSocketPair());
	server.serializeAttachment(attachment);
	return server;
};

describe('presence rules', () => {
	it('lists only joined players with an open socket, leaving out the closing one', () => {
		const p1 = socket({ role: 'player', playerId: 'p1', authenticated: true });
		const sockets = [
			p1,
			socket({ role: 'player', playerId: 'p2', authenticated: true }),
			socket({ role: 'host', authenticated: true }),
			socket({ role: 'player', authenticated: true }),
		];
		const context = { getWebSockets: () => sockets, env };

		expect(onlinePlayerIds(context)).toEqual(new Set(['p1', 'p2']));
		expect(onlinePlayerIds(context, p1)).toEqual(new Set(['p2']));
	});

	it('closes the question when everyone still online has answered', () => {
		expect(allOnlineAnswered(state([answer('p1'), answer('p2')]), new Set(['p1', 'p2']))).toBe(true);
		expect(allOnlineAnswered(state([answer('p1')]), new Set(['p1', 'p2']))).toBe(false);
	});

	it('keeps the timer when the whole room dropped at once', () => {
		expect(allOnlineAnswered(state([answer('p1')]), new Set())).toBe(false);
	});

	it('counts someone who answered and then dropped, so answered never goes over the total', () => {
		expect(activePlayerCount(state([answer('p3')]), new Set(['p1']))).toBe(2);
		expect(activePlayerCount(state([]), new Set(['p1', 'p2']))).toBe(2);
	});
});
