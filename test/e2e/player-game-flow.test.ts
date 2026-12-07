import { expect, test } from 'playwright/test';

import { createGame, WsTestClient } from '../integration/utils/ws-client';
import { answerButtons, submitPlayerName } from './player-flow';

const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function createHostedQuiz() {
	const game = await createGame(baseUrl);
	const host = new WsTestClient({ baseUrl, gameId: game.gameId, role: 'host', hostSecret: game.hostSecret });
	return { game, host };
}

test.describe('Player Game Flow E2E', () => {
	test('sending an answer locks the choice and notifies the host', async ({ page }) => {
		const { game, host } = await createHostedQuiz();
		try {
			await host.connect();
			await page.goto(`/play?gameId=${game.gameId}`);
			await submitPlayerName(page, 'E2E');
			await host.waitForMessage('lobbyUpdate', 10_000, (message) => message.players.length === 1);
			await host.startGame();
			const buttons = answerButtons(page);
			await expect(buttons.first()).toBeEnabled({ timeout: 15_000 });
			await buttons.first().click();

			await expect(page.getByRole('heading', { name: 'ส่งแล้ว' })).toBeVisible();
			await expect(buttons).toHaveCount(0);
			const answer = await host.waitForMessage('playerAnswered');
			expect(answer.answeredCount).toBe(1);
		} finally {
			host.close();
		}
	});

	test('player can join, answer, and see the reveal and leaderboard', async ({ page }) => {
		const { game, host } = await createHostedQuiz();
		try {
			await host.connect();
			await page.goto(`/play?gameId=${game.gameId}`);
			await submitPlayerName(page, 'Round');
			await host.waitForMessage('lobbyUpdate', 10_000, (message) => message.players.length === 1);
			await expect(page.getByRole('heading', { name: 'Round Tester' })).toBeVisible();

			await host.startGame();
			const buttons = answerButtons(page);
			await expect(buttons.first()).toBeEnabled({ timeout: 15_000 });
			await buttons.first().click();
			await host.waitForMessage('reveal', 10_000);
			await expect(page.getByRole('heading', { name: /^(ถูกต้อง|ยังไม่ถูก)$/ })).toBeVisible();

			host.nextState();
			await host.waitForMessage('leaderboard', 10_000);
			await expect(page.getByText('อันดับของคุณ', { exact: true })).toBeVisible();
		} finally {
			host.close();
		}
	});

	test('player can enter a room code to reach the name form', async ({ page }) => {
		const game = await createGame(baseUrl);
		await page.goto('/play');
		await page.getByLabel('รหัสห้องบนจอใหญ่').fill(game.gameId);
		await page.getByRole('button', { name: 'เข้าร่วม', exact: true }).click();
		await expect(page.getByLabel('ชื่อ', { exact: true })).toBeVisible();
		await expect(page.getByLabel('นามสกุล')).toBeVisible();
	});

	test('player can enter a room code and their name to join the lobby', async ({ page }) => {
		const { game, host } = await createHostedQuiz();
		try {
			await host.connect();
			await page.goto('/');
			await page.getByLabel('รหัสห้องบนจอใหญ่').fill(game.gameId);
			await page.getByRole('button', { name: 'เข้าร่วม', exact: true }).click();
			await submitPlayerName(page, 'Full Flow');
			const lobby = await host.waitForMessage('lobbyUpdate', 10_000, (message) => message.players.length === 1);
			expect(lobby.players[0].name).toBe('Full Flow Tester');
			await expect(page.getByRole('heading', { name: 'Full Flow Tester' })).toBeVisible();
			await expect(page.getByText('รอผู้จัดเริ่มเกม')).toBeVisible();
		} finally {
			host.close();
		}
	});
});
