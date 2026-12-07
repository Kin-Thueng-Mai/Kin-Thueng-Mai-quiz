import { expect, test } from 'playwright/test';

test.describe('Home Page', () => {
	test('shows room entry and a link to the host dashboard', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByLabel('รหัสห้องบนจอใหญ่')).toBeVisible();
		await expect(page.getByRole('button', { name: 'เข้าร่วม', exact: true })).toBeDisabled();
		await page.getByRole('link', { name: 'สำหรับผู้จัดเกม' }).click();
		await expect(page).toHaveURL('/host');
		await expect(page.getByRole('heading', { name: 'แบบทดสอบความรู้' })).toBeVisible();
	});

	test('can start a featured quiz', async ({ page }) => {
		await page.goto('/host');
		await page.getByRole('button', { name: /อุ่นเครื่อง 2 ข้อ/ }).click();
		const dialog = page.getByRole('dialog');
		await expect(dialog.getByRole('heading', { name: 'อุ่นเครื่อง 2 ข้อ' })).toBeVisible();
		await dialog.getByRole('button', { name: 'เปิดห้องเกม' }).click();
		await expect(page).toHaveURL(/\/host\/.+/);
		await expect(page.getByText('รอผู้เล่นกรอกรหัสห้อง')).toBeVisible();
	});

	test('can return to the host dashboard from the logo', async ({ page }) => {
		await page.goto('/results');
		await page.getByRole('link', { name: 'กินถึงไหม ควิซ' }).click();
		await expect(page).toHaveURL('/host');
	});
});
