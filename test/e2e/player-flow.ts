import type { Page } from 'playwright/test';

export async function submitPlayerName(page: Page, firstName: string) {
	await page.getByLabel('ชื่อ', { exact: true }).fill(firstName);
	await page.getByLabel('นามสกุล').fill('Tester');
	await page.getByRole('button', { name: 'เข้าเกม' }).click();
}

export function answerButtons(page: Page) {
	return page.getByRole('group', { name: 'ตัวเลือกคำตอบ' }).getByRole('button');
}
