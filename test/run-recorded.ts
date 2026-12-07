import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const resultsDirectory = path.join(root, 'test-results');
const [suite, ...extraArguments] = process.argv.slice(2);
const vitestConfigs: Record<string, string> = {
	unit: 'test/unit/vitest.config.mts',
	react: 'test/react/vitest.config.ts',
	integration: 'test/integration/vitest.config.mts',
	storybook: 'test/storybook/vitest.config.ts',
};
const supported = [...Object.keys(vitestConfigs), 'e2e', 'e2e-report', 'load', 'smoke', 'typecheck', 'knip'];

if (!suite || !supported.includes(suite)) {
	console.error(`Usage: bun run test:record <${supported.join('|')}> [test arguments]`);
	// This file is the command-line entry point for recorded test runs.
	// eslint-disable-next-line unicorn/no-process-exit
	process.exit(2);
}

if (suite === 'e2e-report') {
	const latest = existsSync(resultsDirectory)
		? readdirSync(resultsDirectory)
				.toSorted()
				.toReversed()
				.filter((entry) => entry.includes('-e2e-'))
				.map((entry) => path.join(resultsDirectory, entry, 'playwright-report'))
				.find((directory) => existsSync(path.join(directory, 'index.html')))
		: undefined;
	const reportArguments = extraArguments.length > 0 ? extraArguments : latest ? [latest] : [];
	const result = spawnSync('node', ['node_modules/playwright/cli.js', 'show-report', ...reportArguments], { cwd: root, stdio: 'inherit' });
	// eslint-disable-next-line unicorn/no-process-exit
	process.exit(result.status ?? 1);
}

const startedAt = new Date();
const runId = `${startedAt.toISOString().replaceAll(/[:.]/g, '-')}-${suite}-${randomUUID().slice(0, 8)}`;
const reportDirectory = path.join(resultsDirectory, runId);
mkdirSync(reportDirectory, { recursive: true });

function git(...arguments_: string[]): string | undefined {
	try {
		return execFileSync('git', arguments_, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	} catch {
		return undefined;
	}
}

let executable = 'node';
let arguments_: string[];
if (vitestConfigs[suite]) {
	arguments_ = [
		'node_modules/vitest/vitest.mjs',
		'run',
		'--config',
		vitestConfigs[suite],
		'--reporter=default',
		'--reporter=json',
		`--outputFile=${path.join(reportDirectory, 'results.json')}`,
	];
} else
	switch (suite) {
		case 'e2e': {
			arguments_ = ['node_modules/playwright/cli.js', 'test'];

			break;
		}
		case 'load': {
			arguments_ = ['test/load/load-players.mjs'];

			break;
		}
		case 'smoke': {
			executable = process.execPath;
			arguments_ = ['test/smoke.ts'];

			break;
		}
		default: {
			executable = process.execPath;
			arguments_ = ['run', suite];
		}
	}
arguments_.push(...extraArguments);

// The load script accepts a token; keep it out of the recorded command.
const recordedArguments = arguments_.map((value, index) => (arguments_[index - 1] === '--token' ? '[redacted]' : value));
const metadata = {
	runId,
	suite,
	startedAt: startedAt.toISOString(),
	commit: git('rev-parse', 'HEAD'),
	workingTree: git('status', '--porcelain'),
	command: [executable, ...recordedArguments],
	platform: process.platform,
	target: ['smoke', 'integration', 'e2e'].includes(suite) ? process.env.TEST_BASE_URL || 'http://localhost:3000' : undefined,
	nodeVersion: spawnSync('node', ['--version'], { encoding: 'utf8' }).stdout?.trim(),
	ciRunUrl:
		process.env.GITHUB_ACTIONS === 'true'
			? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
			: undefined,
};
const metadataFile = path.join(reportDirectory, 'run.json');
writeFileSync(metadataFile, JSON.stringify({ ...metadata, status: 'RUNNING' }, undefined, 2));
console.log(`Test evidence: ${path.relative(root, reportDirectory)}`);

const child = spawn(executable, arguments_, {
	cwd: root,
	env: {
		...process.env,
		TEST_REPORT_DIR: reportDirectory,
		PLAYWRIGHT_HTML_OUTPUT_DIR: path.join(reportDirectory, 'playwright-report'),
		PLAYWRIGHT_JSON_OUTPUT_NAME: path.join(reportDirectory, 'results.json'),
	},
	stdio: ['inherit', 'pipe', 'pipe'],
});

child.stdout.on('data', (data: Buffer) => {
	process.stdout.write(data);
	appendFileSync(path.join(reportDirectory, 'stdout.log'), data);
});
child.stderr.on('data', (data: Buffer) => {
	process.stderr.write(data);
	appendFileSync(path.join(reportDirectory, 'stderr.log'), data);
});
child.on('error', (error) => {
	appendFileSync(path.join(reportDirectory, 'stderr.log'), `${error.message}\n`);
});
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
child.on('close', (exitCode, signal) => {
	writeFileSync(
		metadataFile,
		JSON.stringify(
			{
				...metadata,
				finishedAt: new Date().toISOString(),
				durationMs: Date.now() - startedAt.getTime(),
				status: signal ? 'INTERRUPTED' : exitCode === 0 ? 'PASSED' : 'FAILED',
				exitCode,
				signal,
			},
			undefined,
			2,
		),
	);
	process.exitCode = exitCode ?? 1;
});
