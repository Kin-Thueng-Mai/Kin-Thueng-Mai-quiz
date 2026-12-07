import { expect, test } from 'playwright/test';

test.describe('Home Page', () => {
	test('shows the room code box and the host link', async ({ page }) => {
		await page.goto('/');

		await expect(page.getByText('รหัสห้องบนจอใหญ่')).toBeVisible();
		await expect(page.getByPlaceholder('กรอกรหัส')).toBeVisible();
		await expect(page.getByRole('button', { name: /เข้าร่วม/ })).toBeDisabled();
		await expect(page.getByRole('link', { name: 'สำหรับผู้จัดเกม' })).toBeVisible();
	});

	test('host can open a room from a ready-made quiz', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('link', { name: 'สำหรับผู้จัดเกม' }).click();
		await expect(page).toHaveURL('/host');

		// Each ready-made set is one big button ending in "เปิดห้อง"
		await page
			.getByRole('button', { name: /เปิดห้อง$/ })
			.first()
			.click();

		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible();
		await dialog.getByRole('button', { name: 'เปิดห้องเกม' }).click();

		await expect(page).toHaveURL(/\/host\/.+/);
		await expect(page.getByText('รอผู้เล่นกรอกรหัสห้อง')).toBeVisible({ timeout: 10_000 });
	});

	test('back button in the editor returns to the host page', async ({ page }) => {
		await page.goto('/edit');
		await page.getByRole('link', { name: 'Back' }).click();
		await expect(page).toHaveURL('/host');
	});
});
