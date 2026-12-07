import { expect, test } from 'playwright/test';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

test.describe('Quiz Editor Navigation', () => {
	test('non-dirty form does not prompt confirmation on cancel', async ({ page }) => {
		await page.goto('/edit');
		await page.getByRole('link', { name: 'ยกเลิก' }).click();

		const dialog = page.getByRole('alertdialog');
		await expect(dialog).not.toBeVisible();
		expect(page.url()).not.toContain('/edit');
	});

	test('dirty form prompts confirmation on cancel button', async ({ page }) => {
		// 1. Navigate to quiz editor
		await page.goto('/edit');

		// 2. Make the form dirty
		await page.getByLabel('ชื่อชุดคำถาม').fill('Dirty Quiz 1');

		// 3. Try to navigate away via "Cancel" button
		await page.getByRole('link', { name: 'ยกเลิก' }).click();

		// 4. Expect Blocked Dialog
		const dialog = page.getByRole('alertdialog');
		await expect(dialog).toBeVisible();
		await expect(dialog).toContainText('ยังไม่ได้บันทึก');

		// 5. Click "Stay"
		await page.getByRole('button', { name: 'อยู่ต่อ' }).click();
		await expect(dialog).not.toBeVisible();
		expect(page.url()).toContain('/edit');

		// 6. Click "Leave"
		await page.getByRole('link', { name: 'ยกเลิก' }).click();
		await expect(dialog).toBeVisible();
		await page.getByRole('button', { name: 'ออก' }).click();
		await expect(dialog).not.toBeVisible();
		expect(page.url()).not.toContain('/edit');
	});

	test('dirty form prompts on link click', async ({ page }) => {
		await page.goto('/edit');
		await page.getByLabel('ชื่อชุดคำถาม').fill('Dirty Quiz 2');

		await page.getByRole('link', { name: 'Back' }).click();

		const dialog = page.getByRole('alertdialog');
		await expect(dialog).toBeVisible();

		await page.getByRole('button', { name: 'ออก' }).click();
		await expect(dialog).not.toBeVisible();
		await expect(page).toHaveURL(BASE_URL + '/host');
	});
});
