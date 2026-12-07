import { expect, test } from 'playwright/test';

test.describe('Quiz Editor Navigation', () => {
	test('untouched form leaves without asking', async ({ page }) => {
		await page.goto('/edit');
		await page.getByRole('link', { name: 'ยกเลิก' }).click();

		await expect(page.getByRole('alertdialog')).not.toBeVisible();
		await expect(page).toHaveURL('/host');
	});

	test('changed form asks before leaving', async ({ page }) => {
		await page.goto('/edit');
		await page.getByLabel('ชื่อชุดคำถาม').fill('ชุดทดสอบ 1');

		await page.getByRole('link', { name: 'ยกเลิก' }).click();

		const dialog = page.getByRole('alertdialog');
		await expect(dialog).toBeVisible();
		await expect(dialog).toContainText('ยังไม่ได้บันทึก');

		await dialog.getByRole('button', { name: 'อยู่ต่อ' }).click();
		await expect(dialog).not.toBeVisible();
		await expect(page).toHaveURL('/edit');

		await page.getByRole('link', { name: 'ยกเลิก' }).click();
		await expect(dialog).toBeVisible();
		await dialog.getByRole('button', { name: 'ออก', exact: true }).click();
		await expect(dialog).not.toBeVisible();
		await expect(page).toHaveURL('/host');
	});

	test('changed form asks on the back button too', async ({ page }) => {
		await page.goto('/edit');
		await page.getByLabel('ชื่อชุดคำถาม').fill('ชุดทดสอบ 2');

		await page.getByRole('link', { name: 'Back' }).click();

		const dialog = page.getByRole('alertdialog');
		await expect(dialog).toBeVisible();

		await dialog.getByRole('button', { name: 'ออก', exact: true }).click();
		await expect(dialog).not.toBeVisible();
		await expect(page).toHaveURL('/host');
	});
});
