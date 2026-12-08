import { expect, test } from 'playwright/test';
import { z } from 'zod';

import { RATING_SECTIONS } from '../../shared/evaluation';
import { WsTestClient } from '../integration/utils/ws-client';
import { joinWithName } from './helpers';

const TRAINING = { trainingId: 'TRN-20261208-01', name: 'อบรมทดสอบ', date: '2026-12-08', venue: 'ห้องประชุม' };

// The API is stubbed here: the real one writes to the organizer's Google Sheet
test.describe('Post-training evaluation', () => {
	test('participant answers every score and sends once', async ({ page }) => {
		const sent: unknown[] = [];
		await page.route('**/api/evaluations/**', async (route) => {
			if (route.request().method() === 'POST') {
				sent.push(route.request().postDataJSON());
				await route.fulfill({ json: { success: true } });
				return;
			}
			await route.fulfill({ json: { success: true, data: { ...TRAINING, status: 'open' } } });
		});

		await page.goto(`/evaluate/${TRAINING.trainingId}`);
		await expect(page.getByText(TRAINING.name)).toBeVisible();

		await page.getByRole('button', { name: 'ถัดไป' }).click();
		await expect(page.getByText('ยังไม่ได้ตอบข้อนี้').first()).toBeVisible();

		// One area per screen; the app area also asks about problems
		for (const [index, section] of RATING_SECTIONS.entries()) {
			await expect(page.getByRole('heading', { name: section.title })).toBeVisible();
			for (const { id } of section.questions) await page.locator(`#question-${id} label`).nth(3).click();
			if (section.id === 'app') await page.getByText('แอปช้าหรือค้าง').click();
			if (index < RATING_SECTIONS.length - 1) await page.getByRole('button', { name: 'ถัดไป' }).click();
		}
		// Reaching the last screen must not send by itself
		expect(sent).toHaveLength(0);
		await page.getByRole('button', { name: 'ส่งแบบประเมิน' }).click();

		await expect(page.getByRole('heading', { name: 'บันทึกคำตอบแล้ว' })).toBeVisible();
		expect(sent).toHaveLength(1);
		expect(sent[0]).toMatchObject({ appIssues: ['slow'], ratings: { knowledge_01: 4, overall_01: 4 } });

		await page.reload();
		await expect(page.getByRole('heading', { name: 'บันทึกคำตอบแล้ว' })).toBeVisible();
	});

	test('closed round shows no form', async ({ page }) => {
		await page.route('**/api/evaluations/**', (route) =>
			route.fulfill({ json: { success: true, data: { ...TRAINING, status: 'closed' } } }),
		);

		await page.goto(`/evaluate/${TRAINING.trainingId}`);

		await expect(page.getByRole('heading', { name: 'ปิดรับคำตอบแล้ว' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'ส่งแบบประเมิน' })).toBeHidden();
	});

	test('organizer opens a round from the host menu and gets the QR code', async ({ page }) => {
		let status = 'draft';
		const summary = { responses: 0, sections: [], issues: [], issueOthers: [], improvements: [], features: [] };
		await page.route('**/api/evaluation-admin/**', async (route) => {
			const url = route.request().url();
			if (route.request().method() === 'PUT') status = 'open';
			const session = { ...TRAINING, status, expectedAttendees: 30, responses: 0 };
			const data = url.endsWith('/summary') ? summary : url.endsWith('/sessions') ? [session] : session;
			await route.fulfill({ json: { success: true, data } });
		});

		await page.goto('/host');
		await page.getByRole('link', { name: 'แบบประเมิน' }).click();
		await page.getByRole('button', { name: 'เปิดรับคำตอบ', exact: true }).click();

		await expect(page.getByText(`/evaluate/${TRAINING.trainingId}`)).toBeVisible();
		await expect(page.getByRole('button', { name: 'ปิดรับคำตอบ', exact: true })).toBeVisible();
	});
});

test('a finished game sends the player to the open evaluation', async ({ page, baseURL }) => {
	await page.route('**/api/evaluations/**', (route) => {
		const current = route.request().url().endsWith('/current');
		const data = current ? { trainingId: TRAINING.trainingId } : { ...TRAINING, status: 'open' };
		return route.fulfill({ json: { success: true, data } });
	});

	const response = await fetch(`${baseURL}/api/games`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'x-user-id': `evaluation-${Date.now()}`, 'x-turnstile-token': 'test' },
		body: JSON.stringify({ questionCount: 1 }),
	});
	const { data: game } = z.object({ data: z.object({ id: z.string(), hostSecret: z.string() }) }).parse(await response.json());
	const host = new WsTestClient({ baseUrl: baseURL!, gameId: game.id, role: 'host', hostSecret: game.hostSecret });

	try {
		await host.connect();
		await host.waitForMessage('lobbyUpdate');
		await page.goto(`/play?gameId=${game.id}`);
		await joinWithName(page, 'สมใจ', 'ทดสอบ');
		await host.waitForMessage('lobbyUpdate', 10_000, (m) => m.players.length === 1);
		await host.startGame();

		// Skip through the single question to the final screen
		await expect(async () => {
			host.nextState();
			await expect(page.getByText('อันดับสุดท้าย')).toBeVisible({ timeout: 500 });
		}).toPass({ timeout: 30_000 });

		await expect(page.getByRole('link', { name: 'ทำแบบประเมินเลย' })).toBeVisible();
		await expect(page).toHaveURL(`/evaluate/${TRAINING.trainingId}`, { timeout: 15_000 });
		await expect(page.getByRole('button', { name: 'ถัดไป' })).toBeVisible();
	} finally {
		host.close();
	}
});
