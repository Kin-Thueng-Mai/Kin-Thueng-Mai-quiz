import { expect, test } from 'playwright/test';
import { z } from 'zod';

test.describe('Quiz Management', () => {
	test('full lifecycle: create, edit, and delete quiz', async ({ page }) => {
		// The training dashboard hides custom quizzes, but the editor route remains available.
		await page.goto('/edit');
		await expect(page.getByRole('heading', { name: 'สร้างชุดคำถามใหม่' })).toBeVisible();
		const title = page.getByLabel('ชื่อชุดคำถาม');
		const questions = page.getByLabel('คำถาม', { exact: true });
		const firstOptions = page.getByPlaceholder('ตัวเลือก 1', { exact: true });
		const secondOptions = page.getByPlaceholder('ตัวเลือก 2', { exact: true });
		const doublePoints = page.getByRole('button', { name: 'Double points' });
		const save = page.getByRole('button', { name: 'Save Quiz' });

		await title.fill('E2E Lifecycle Quiz');
		await questions.first().fill('What is 2 + 2?');
		await firstOptions.first().fill('3');
		await secondOptions.first().fill('4');
		await page.getByRole('radiogroup').first().getByRole('radio').nth(1).click();
		await page.getByRole('button', { name: 'เพิ่มข้อ' }).click();
		await questions.nth(1).fill('Is the sky blue?');
		await firstOptions.nth(1).fill('Yes');
		await secondOptions.nth(1).fill('No');
		await doublePoints.nth(1).click();
		const [created] = await Promise.all([
			page.waitForResponse(
				(response) => new URL(response.url()).pathname === '/api/quizzes/custom' && response.request().method() === 'POST',
			),
			save.click(),
		]);
		expect(created.ok()).toBe(true);
		const {
			data: { id },
		} = z.object({ data: z.object({ id: z.string() }) }).parse(await created.json());
		const userId = created.request().headers()['x-user-id'];
		const requestOptions = { headers: { 'x-user-id': userId } };
		const quizPath = `/api/quizzes/custom/${id}`;
		await expect(page).toHaveURL('/host');
		await expect(page.getByText('บันทึก "E2E Lifecycle Quiz" แล้ว')).toBeVisible();

		await page.goto(`/edit/${id}`);
		await expect(page.getByRole('heading', { name: 'แก้ไขชุดคำถาม' })).toBeVisible();
		await expect(title).toHaveValue('E2E Lifecycle Quiz');
		await expect(doublePoints.nth(1)).toHaveAttribute('aria-pressed', 'true');
		await title.fill('E2E Lifecycle Quiz Updated');
		await save.click();
		await expect(page).toHaveURL('/host');

		const updated = await page.request.get(quizPath, requestOptions);
		await expect(updated).toBeOK();
		expect(await updated.json()).toMatchObject({ data: { title: 'E2E Lifecycle Quiz Updated' } });
		await expect(await page.request.delete(quizPath, requestOptions)).toBeOK();
		const deleted = await page.request.get(quizPath, requestOptions);
		expect(deleted.status()).toBe(404);
	});

	test('validation: cannot save invalid quiz', async ({ page }) => {
		await page.goto('/edit');
		await page.getByRole('button', { name: 'Save Quiz' }).click();
		await expect(page.getByText(/title is required/i)).toBeVisible();
	});
});
