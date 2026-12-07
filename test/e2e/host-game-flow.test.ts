import { test, expect } from 'playwright/test';

import { createGame, WsTestClient } from '../integration/utils/ws-client';
import { answerFirstOption, joinWithName } from './helpers';

/**
 * E2E tests for the host game flow.
 *
 * The host page needs the hostSecret saved in this browser, so most host checks talk to the
 * game over WebSocket. Opening /host/:gameId without the secret shows an error screen.
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

test.describe('Host Game Flow E2E', () => {
	test.describe('Host Page Access', () => {
		test('host page shows an error when no secret is stored', async ({ page }) => {
			const game = await createGame(BASE_URL);

			await page.goto(`/host/${game.gameId}`);

			await expect(page.getByText(/หมดเวลาเชื่อมต่อ|เข้าไม่ได้/)).toBeVisible({ timeout: 10_000 });
		});
	});

	test.describe('Host via WebSocket', () => {
		test('host receives lobbyUpdate after connecting', async () => {
			const game = await createGame(BASE_URL);

			const host = new WsTestClient({
				baseUrl: BASE_URL,
				gameId: game.gameId,
				role: 'host',
				hostSecret: game.hostSecret,
			});

			try {
				await host.connect();
				const lobbyUpdate = await host.waitForMessage('lobbyUpdate');

				expect(lobbyUpdate.gameId).toBe(game.gameId);
				expect(lobbyUpdate.pin).toBe(game.pin);
				expect(Array.isArray(lobbyUpdate.players)).toBe(true);
			} finally {
				host.close();
			}
		});

		test('host sees player join in lobby update', async () => {
			const game = await createGame(BASE_URL);

			const host = new WsTestClient({
				baseUrl: BASE_URL,
				gameId: game.gameId,
				role: 'host',
				hostSecret: game.hostSecret,
			});

			const player = new WsTestClient({
				baseUrl: BASE_URL,
				gameId: game.gameId,
				role: 'player',
			});

			try {
				await host.connect();
				await host.waitForMessage('lobbyUpdate');

				await player.connect();
				await player.joinAndWait('E2ETestPlayer');

				const lobbyUpdate = await host.waitForMessage('lobbyUpdate', 5000, (m) => m.players.length === 1);
				expect(lobbyUpdate.players).toHaveLength(1);
				expect(lobbyUpdate.players[0].name).toBe('E2ETestPlayer');
			} finally {
				host.close();
				player.close();
			}
		});

		test('host can start game and advance phases', async () => {
			const game = await createGame(BASE_URL);

			const host = new WsTestClient({
				baseUrl: BASE_URL,
				gameId: game.gameId,
				role: 'host',
				hostSecret: game.hostSecret,
			});

			const player = new WsTestClient({
				baseUrl: BASE_URL,
				gameId: game.gameId,
				role: 'player',
			});

			try {
				await host.connect();
				await host.waitForMessage('lobbyUpdate');

				await player.connect();
				await player.joinAndWait('StartGamePlayer');

				await host.startGame();

				const getReady = await host.waitForMessage('getReady', 10_000);
				expect(getReady.totalQuestions).toBeGreaterThan(0);

				const questionStart = await host.waitForMessage('questionStart', 15_000);
				expect(questionStart.questionText).toBeTruthy();
				expect(questionStart.options.length).toBeGreaterThanOrEqual(2);
			} finally {
				host.close();
				player.close();
			}
		});
	});

	test.describe('Full Game via Browser', () => {
		test('player can join and answer via browser', async ({ page }) => {
			const game = await createGame(BASE_URL);

			const host = new WsTestClient({
				baseUrl: BASE_URL,
				gameId: game.gameId,
				role: 'host',
				hostSecret: game.hostSecret,
			});

			try {
				await host.connect();
				await host.waitForMessage('lobbyUpdate');

				await page.goto(`/play?gameId=${game.gameId}`);
				await joinWithName(page, 'สมใจ', 'ทดสอบ');

				await host.waitForMessage('lobbyUpdate', 10_000, (m) => m.players.length === 1);

				await host.startGame();
				await host.waitForMessage('questionStart', 15_000);

				await answerFirstOption(page);
			} finally {
				host.close();
			}
		});
	});
});
