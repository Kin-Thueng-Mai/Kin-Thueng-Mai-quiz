import path from 'node:path';

import { defineConfig, devices } from 'playwright/test';

const testBaseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';

export default defineConfig({
	testDir: './test/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	workers: process.env.CI ? 1 : undefined,
	timeout: 45_000,
	globalTimeout: process.env.CI ? 8 * 60_000 : 0,
	reporter: process.env.TEST_REPORT_DIR ? [['list'], ['html', { open: 'never' }], ['json']] : [['html', { open: 'never' }]],
	outputDir: process.env.TEST_REPORT_DIR ? path.join(process.env.TEST_REPORT_DIR, 'artifacts') : undefined,
	use: {
		baseURL: testBaseUrl,
		actionTimeout: 10_000,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
	],
	webServer:
		process.env.CI || process.env.TEST_BASE_URL
			? undefined
			: {
					command: 'bun run build:worker-types && bunx vite --host 127.0.0.1 --port 3000 --strictPort',
					url: `${testBaseUrl}/api/health`,
					reuseExistingServer: false,
					timeout: 120_000,
				},
});
