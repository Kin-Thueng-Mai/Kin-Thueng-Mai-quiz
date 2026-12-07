import { test, expect } from 'playwright/test';

import { createGame, WsTestClient } from '../integration/utils/ws-client';
import { answerButtons, answerFirstOption, joinWithName } from './helpers';

/**
 * E2E tests for the player game flow: the browser UI that integration tests cannot see.
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

test.describe('Player Game Flow E2E', () => {
	test.describe('Answer Submission', () => {
		test('tapping an answer sends it and hides the buttons', async ({ page }) => {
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
				await joinWithName(page, 'สมชาย', 'ทดสอบ');

				await host.waitForMessage('lobbyUpdate', 10_000, (m) => m.players.length === 1);

				// Listen before the game starts so the answer message is not missed
				const playerAnsweredPromise = host.waitForMessage('playerAnswered', 30_000);

				await host.startGame();
				await host.waitForMessage('questionStart', 15_000);

				await answerFirstOption(page);
				await expect(answerButtons(page)).toHaveCount(0);

				const playerAnswered = await playerAnsweredPromise;
				expect(playerAnswered.answeredCount).toBe(1);
			} finally {
				host.close();
			}
		});
	});

	test.describe('Game Round Flow', () => {
		test('player completes a round: join, answer, reveal, leaderboard', async ({ page }) => {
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
				const name = await joinWithName(page, 'สมหญิง', 'ทดสอบ');

				await host.waitForMessage('lobbyUpdate', 10_000, (m) => m.players.length === 1);

				await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 10_000 });
				await expect(page.getByText('รอผู้จัดเริ่มเกม')).toBeVisible();

				await host.startGame();
				await host.waitForMessage('questionStart', 15_000);

				await answerFirstOption(page);

				host.nextState();
				await host.waitForMessage('reveal', 10_000);
				await expect(page.getByText(/^(ถูกต้อง|ยังไม่ถูก)$/)).toBeVisible({ timeout: 5000 });

				host.nextState();
				await host.waitForMessage('leaderboard', 10_000);
				await expect(page.getByText('อันดับของคุณ')).toBeVisible({ timeout: 5000 });
			} finally {
				host.close();
			}
		});
	});

	test.describe('Room Code Entry', () => {
		test('a valid room code opens the name screen', async ({ page }) => {
			const game = await createGame(BASE_URL);

			await page.goto('/play');

			const codeInput = page.getByPlaceholder('กรอกรหัส');
			await expect(codeInput).toBeVisible({ timeout: 5000 });
			await codeInput.fill(game.gameId);

			await page.getByRole('button', { name: /เข้าร่วม/ }).click();

			await expect(page.getByLabel('ชื่อ', { exact: true })).toBeVisible({ timeout: 5000 });
		});

		test('a wrong room code shows an error', async ({ page }) => {
			await page.goto('/play');

			await page.getByPlaceholder('กรอกรหัส').fill('zz9999zz');
			await page.getByRole('button', { name: /เข้าร่วม/ }).click();

			await expect(page.getByRole('alert')).toContainText('ไม่พบห้องนี้');
		});

		test('full flow: room code, name, lobby', async ({ page }) => {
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

				await page.goto('/play');
				await page.getByPlaceholder('กรอกรหัส').fill(game.gameId);
				await page.getByRole('button', { name: /เข้าร่วม/ }).click();

				const name = await joinWithName(page, 'สมพร', 'ทดสอบ');

				await host.waitForMessage('lobbyUpdate', 10_000, (m) => m.players.length === 1);

				await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 10_000 });
				await expect(page.getByText('เข้าห้องแล้ว')).toBeVisible();
			} finally {
				host.close();
			}
		});
	});
});
