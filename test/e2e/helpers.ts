import { expect, type Page } from 'playwright/test';

/** Fill the name screen on /play and join. Returns the full name the host will see. */
export async function joinWithName(page: Page, firstName: string, lastName: string): Promise<string> {
	await page.getByLabel('ชื่อ', { exact: true }).fill(firstName);
	await page.getByLabel('นามสกุล', { exact: true }).fill(lastName);
	await page.getByRole('button', { name: 'เข้าเกม' }).click();
	return `${firstName} ${lastName}`;
}

/** The answer buttons on the player phone. */
export function answerButtons(page: Page) {
	return page.getByRole('group', { name: 'ตัวเลือกคำตอบ' }).getByRole('button');
}

/** Tap the first answer and wait for the "sent" screen. */
export async function answerFirstOption(page: Page) {
	const buttons = answerButtons(page);
	await expect(buttons.first()).toBeEnabled({ timeout: 15_000 });
	await buttons.first().click();
	await expect(page.getByText('ส่งแล้ว')).toBeVisible({ timeout: 5000 });
}
