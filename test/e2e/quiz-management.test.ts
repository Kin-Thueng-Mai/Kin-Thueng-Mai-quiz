import { expect, test, type Page } from 'playwright/test';

/**
 * The host page hides "your own sets" for the training (SHOW_CUSTOM_QUIZZES), but the editor
 * still works at /edit, so these tests open it directly.
 */

/** Look up a saved set by title through the API, using this browser's user id. */
async function findQuizId(page: Page, title: string): Promise<string | undefined> {
	return page.evaluate(async (wanted) => {
		const userId = localStorage.getItem('timoot_user_id') ?? '';
		const response = await fetch('/api/quizzes/custom', { headers: { 'x-user-id': userId } });
		const json: unknown = await response.json();
		const list: unknown[] = Array.isArray(json)
			? json
			: json && typeof json === 'object' && 'data' in json && Array.isArray(json.data)
				? json.data
				: [];
		for (const quiz of list) {
			if (quiz && typeof quiz === 'object' && 'title' in quiz && quiz.title === wanted && 'id' in quiz && typeof quiz.id === 'string') {
				return quiz.id;
			}
		}
		return;
	}, title);
}

async function deleteQuiz(page: Page, quizId: string) {
	await page.evaluate(async (id) => {
		const userId = localStorage.getItem('timoot_user_id') ?? '';
		await fetch(`/api/quizzes/custom/${id}`, { method: 'DELETE', headers: { 'x-user-id': userId } });
	}, quizId);
}

test.describe('Quiz Management', () => {
	test('create a set, then open and edit it', async ({ page }) => {
		const title = `ชุดทดสอบ ${Date.now()}`;
		const updatedTitle = `${title} แก้ไข`;

		// Create
		await page.goto('/edit');
		await expect(page.getByRole('heading', { name: 'สร้างชุดคำถามใหม่' })).toBeVisible();

		await page.getByLabel('ชื่อชุดคำถาม').fill(title);

		await page.getByLabel('คำถาม', { exact: true }).first().fill('ผักควรกินวันละกี่ทัพพี');
		await page.getByPlaceholder('ตัวเลือก 1').first().fill('1 ทัพพี');
		await page.getByPlaceholder('ตัวเลือก 2').first().fill('4 ทัพพี');
		await page.getByRole('radio').nth(1).click();

		await page.getByRole('button', { name: 'เพิ่มข้อ' }).click();

		await page.getByLabel('คำถาม', { exact: true }).nth(1).fill('น้ำหวานมีน้ำตาลมากไหม');
		await page.getByPlaceholder('ตัวเลือก 1').nth(1).fill('มาก');
		await page.getByPlaceholder('ตัวเลือก 2').nth(1).fill('น้อย');

		await page.getByRole('button', { name: 'Double points' }).nth(1).click();

		await page.getByRole('button', { name: 'บันทึกชุดคำถาม' }).click();

		await expect(page).toHaveURL('/host');
		await expect(page.getByText(`บันทึก "${title}" แล้ว`)).toBeVisible();

		const quizId = await findQuizId(page, title);
		expect(quizId).toBeTruthy();

		try {
			// Edit: the saved values come back, and an untouched form leaves without asking
			await page.goto(`/edit/${quizId}`);
			await expect(page.getByRole('heading', { name: 'แก้ไขชุดคำถาม' })).toBeVisible();
			await expect(page.getByLabel('ชื่อชุดคำถาม')).toHaveValue(title);
			await expect(page.getByRole('button', { name: 'Double points' }).nth(1)).toHaveAttribute('aria-pressed', 'true');

			await page.getByLabel('ชื่อชุดคำถาม').fill(updatedTitle);
			await page.getByRole('button', { name: 'บันทึกชุดคำถาม' }).click();

			await expect(page).toHaveURL('/host');
			await expect(page.getByText(`บันทึก "${updatedTitle}" แล้ว`)).toBeVisible();
		} finally {
			if (quizId) await deleteQuiz(page, quizId);
		}
	});

	test('an untouched saved set leaves without asking', async ({ page }) => {
		const title = `ชุดไม่แก้ ${Date.now()}`;

		await page.goto('/edit');
		await page.getByLabel('ชื่อชุดคำถาม').fill(title);
		await page.getByLabel('คำถาม', { exact: true }).first().fill('ข้าวกล้องดีไหม');
		await page.getByPlaceholder('ตัวเลือก 1').first().fill('ดี');
		await page.getByPlaceholder('ตัวเลือก 2').first().fill('ไม่ดี');
		await page.getByRole('button', { name: 'บันทึกชุดคำถาม' }).click();
		await expect(page).toHaveURL('/host');

		const quizId = await findQuizId(page, title);
		expect(quizId).toBeTruthy();

		try {
			await page.goto(`/edit/${quizId}`);
			await expect(page.getByLabel('ชื่อชุดคำถาม')).toHaveValue(title);
			await page.getByRole('link', { name: 'ยกเลิก' }).click();

			await expect(page.getByRole('alertdialog')).not.toBeVisible();
			await expect(page).toHaveURL('/host');
		} finally {
			if (quizId) await deleteQuiz(page, quizId);
		}
	});

	test('cannot save without a title', async ({ page }) => {
		await page.goto('/edit');

		await page.getByRole('button', { name: 'บันทึกชุดคำถาม' }).click();

		await expect(page.getByText(/ตั้งชื่อชุดคำถาม/).first()).toBeVisible();
		await expect(page).toHaveURL('/edit');
	});
});
