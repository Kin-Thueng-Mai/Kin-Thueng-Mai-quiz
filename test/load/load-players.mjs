#!/usr/bin/env node
/**
 * Load test: simulate many phones playing one quiz game.
 *
 * Two modes:
 *   1) Auto host (default): the script creates a game, hosts it, and plays it to the end.
 *        node test/load/load-players.mjs --base http://localhost:3186 --players 150
 *   2) Players only: you host on the real screen, the script sends the players.
 *        node test/load/load-players.mjs --base https://quiz.example.com --game <gameId> --players 150
 *
 * Options:
 *   --base <url>        server origin (default http://localhost:3186)
 *   --players <n>       number of simulated players (default 150)
 *   --game <id>         join an existing game instead of creating one
 *   --ramp <ms>         spread connections over this many ms (default 0 = all at once)
 *   --answer-max <ms>   players answer at a random time up to this (default 8000)
 *   --quiz <id>         quiz id to create the game with (auto host mode)
 *   --retry <n>         reconnect a broken socket up to n times after 2 s, like the app (default 0)
 *   --timeout-min <n>   give up after n minutes (default 10, or 30 with --game)
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';

import * as devalue from 'devalue';

// "--players 200" becomes { players: '200' }
const cliPairs = [];
const cliValues = process.argv.slice(2);
for (const [index, value] of cliValues.entries()) {
	if (value.startsWith('--')) cliPairs.push([value.slice(2), cliValues[index + 1]]);
}
const arguments_ = Object.fromEntries(cliPairs);

const BASE = (arguments_.base ?? 'http://localhost:3186').replace(/\/$/, '');
const WS_BASE = BASE.replace(/^http/, 'ws');
const PLAYERS = Number(arguments_.players ?? 150);
const RAMP_MS = Number(arguments_.ramp ?? 0);
const ANSWER_MAX_MS = Number(arguments_['answer-max'] ?? 8000);
// Reconnect tries per player after a broken socket, like the app does (0 = give up at once)
const RETRY = Number(arguments_.retry ?? 0);
// A person hosting on the real screen is slower than the auto host
const TIMEOUT_MIN = Number(arguments_['timeout-min'] ?? (arguments_.game ? 30 : 10));
const HOST_STEP_MS = 1500;
const HOST_USER_ID = crypto.randomUUID();

const send = (ws, message) => ws.send(devalue.stringify(message));
const parse = (data) => devalue.parse(typeof data === 'string' ? data : Buffer.from(data).toString());
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const now = () => performance.now();

function percentile(values, p) {
	if (values.length === 0) return 0;
	const sorted = values.toSorted((a, b) => a - b);
	return Math.round(sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))]);
}

const stats = {
	connectMs: [],
	joinMs: [],
	answerAckMs: [],
	broadcastSkewMs: [],
	joined: 0,
	errors: new Map(),
	closedEarly: 0,
	retries: 0,
	revealsPerQuestion: new Map(),
	explanationsSeen: 0,
	gameEndRevealed: 0,
	finalLeaderboardSize: 0,
	hostAnsweredCounts: [],
};

function countError(code) {
	stats.errors.set(code, (stats.errors.get(code) ?? 0) + 1);
}

// Each broadcast is stamped when the first player receives it; later arrivals show the spread.
const firstArrival = new Map();
function markBroadcast(key) {
	const t = now();
	if (firstArrival.has(key)) {
		stats.broadcastSkewMs.push(t - firstArrival.get(key));
	} else {
		firstArrival.set(key, t);
	}
}

async function createGame() {
	const response = await fetch(`${BASE}/api/games`, {
		method: 'POST',
		// The token only passes on a site that still uses Cloudflare's always-pass test secret; dev skips the check.
		headers: {
			'content-type': 'application/json',
			'x-user-id': HOST_USER_ID,
			'x-turnstile-token': arguments_.token ?? 'XXXX.DUMMY.TOKEN.XXXX',
		},
		body: JSON.stringify(arguments_.quiz ? { quizId: arguments_.quiz } : {}),
	});
	const body = await response.json();
	if (!body.success) throw new Error(`Create game failed (${response.status}): ${body.error}`);
	return body.data;
}

function startPlayer(gameId, index, done) {
	const nickname = `ผู้ทดสอบ ${String(index + 1).padStart(3, '0')}`;
	let joinSentAt = 0;
	let answerSentAt = 0;
	let currentQuestion = -1;
	let finished = false;
	let playerId;
	let playerToken;
	let attempts = 0;
	let ws;

	const openSocket = () => {
		attempts++;
		const t0 = now();
		let opened = false;
		ws = new WebSocket(`${WS_BASE}/api/games/${gameId}/ws`);
		const socket = ws;

		socket.addEventListener('open', () => {
			opened = true;
			stats.connectMs.push(now() - t0);
			send(socket, { type: 'connect', role: 'player', gameId, playerId, playerToken });
		});
		socket.addEventListener('message', (event) => onMessage(socket, event));
		socket.addEventListener('error', (event) => {
			const detail = event.error?.cause?.code ?? event.error?.code ?? event.error?.message ?? event.message ?? 'unknown';
			countError(`SOCKET_ERROR ${opened ? 'after open' : 'before open'} ${detail} at ${Math.round(now() - t0)}ms`);
		});
		socket.addEventListener('close', (event) => {
			if (finished) return;
			// Like the app: anything but a normal or app close (4xxx) reconnects after 2 s
			if (RETRY && event.code !== 1000 && event.code < 4000 && attempts <= RETRY) {
				stats.retries++;
				setTimeout(openSocket, 2000);
				return;
			}
			stats.closedEarly++;
			countError(`CLOSED code ${event.code}`);
			finished = true;
			done();
		});
	};

	const onMessage = async (socket, event) => {
		const message = parse(event.data);
		switch (message.type) {
			case 'connected': {
				if (!message.playerId) {
					joinSentAt = now();
					send(socket, { type: 'join', nickname });
				} else if (joinSentAt && !playerId) {
					playerId = message.playerId;
					playerToken = message.playerToken;
					stats.joinMs.push(now() - joinSentAt);
					stats.joined++;
				}
				break;
			}
			case 'questionStart': {
				currentQuestion = message.questionIndex;
				markBroadcast(`q${message.questionIndex}`);
				break;
			}
			case 'readingEnd': {
				const question = currentQuestion;
				await sleep(300 + Math.random() * ANSWER_MAX_MS);
				if (finished || question !== currentQuestion) return;
				if (socket.readyState !== WebSocket.OPEN) return;
				answerSentAt = now();
				send(socket, { type: 'submitAnswer', answerIndex: Math.floor(Math.random() * 4) % 4 });
				break;
			}
			case 'answerReceived': {
				stats.answerAckMs.push(now() - answerSentAt);
				break;
			}
			case 'reveal': {
				markBroadcast(`r${currentQuestion}`);
				stats.revealsPerQuestion.set(currentQuestion, (stats.revealsPerQuestion.get(currentQuestion) ?? 0) + 1);
				if (message.explanation) stats.explanationsSeen++;
				break;
			}
			case 'gameEnd': {
				if (message.revealed) {
					stats.gameEndRevealed++;
					finished = true;
					socket.close(1000, 'done');
					done();
				}
				break;
			}
			case 'error': {
				// Answers outside 4 options on 2-option questions are expected noise from random picks.
				countError(message.code);
				break;
			}
			case 'kicked': {
				countError('KICKED');
				break;
			}
		}
	};

	openSocket();
}

function startHost(game, onAllJoined) {
	return new Promise((resolve) => {
		const ws = new WebSocket(`${WS_BASE}/api/games/${game.id}/host-ws?token=${game.hostSecret}`);
		let started = false;
		ws.addEventListener('message', async (event) => {
			const message = parse(event.data);
			switch (message.type) {
				case 'lobbyUpdate': {
					if (!started && message.players.length >= PLAYERS) {
						started = true;
						onAllJoined(message.players.length);
						await sleep(500);
						send(ws, { type: 'startGame' });
					}
					break;
				}
				case 'playerAnswered': {
					stats.hostAnsweredCounts.push(message.answeredCount);
					break;
				}
				case 'reveal':
				case 'leaderboard': {
					await sleep(HOST_STEP_MS);
					send(ws, { type: 'nextState', phaseVersion: message.phaseVersion });
					break;
				}
				case 'gameEnd': {
					if (message.revealed) {
						stats.finalLeaderboardSize = message.finalLeaderboard.length;
						ws.close(1000, 'done');
						resolve();
					}
					break;
				}
				case 'error': {
					countError(`HOST_${message.code}`);
					break;
				}
			}
		});
	});
}

async function main() {
	const started = now();
	let gameId = arguments_.game;
	let hostDone = Promise.resolve();

	if (gameId) {
		console.log(`Joining existing game ${gameId}; start it from the host screen when the lobby is full`);
	} else {
		const game = await createGame();
		gameId = game.id;
		console.log(`Game ${game.id} created (PIN ${game.pin}), ${game.questions.length} questions`);
		hostDone = startHost(game, (count) =>
			console.log(`All ${count} players in the lobby after ${Math.round(now() - started)} ms, starting`),
		);
	}

	let finishedPlayers = 0;
	const allPlayersDone = new Promise((resolve) => {
		const done = () => {
			finishedPlayers++;
			if (finishedPlayers === PLAYERS) resolve();
		};
		for (let index = 0; index < PLAYERS; index++) {
			const delay = RAMP_MS ? (RAMP_MS / PLAYERS) * index : 0;
			setTimeout(() => startPlayer(gameId, index, done), delay);
		}
	});

	const timeout = sleep(TIMEOUT_MIN * 60 * 1000).then(() => 'timeout');
	const result = await Promise.race([Promise.all([allPlayersDone, hostDone]), timeout]);

	const reveals = [...stats.revealsPerQuestion.entries()].toSorted((a, b) => a[0] - b[0]);
	const report = {
		target: BASE,
		players: PLAYERS,
		result: result === 'timeout' ? 'TIMEOUT' : 'finished',
		totalSeconds: Math.round((now() - started) / 1000),
		joined: `${stats.joined}/${PLAYERS}`,
		connectMs: { p50: percentile(stats.connectMs, 50), p95: percentile(stats.connectMs, 95), max: percentile(stats.connectMs, 100) },
		joinMs: { p50: percentile(stats.joinMs, 50), p95: percentile(stats.joinMs, 95), max: percentile(stats.joinMs, 100) },
		answerAckMs: {
			count: stats.answerAckMs.length,
			p50: percentile(stats.answerAckMs, 50),
			p95: percentile(stats.answerAckMs, 95),
			max: percentile(stats.answerAckMs, 100),
		},
		broadcastSpreadMs: {
			p50: percentile(stats.broadcastSkewMs, 50),
			p95: percentile(stats.broadcastSkewMs, 95),
			max: percentile(stats.broadcastSkewMs, 100),
		},
		revealsReceived: Object.fromEntries(reveals.map(([q, n]) => [`question ${q + 1}`, `${n}/${PLAYERS}`])),
		explanationsSeen: stats.explanationsSeen,
		gameEndReceived: `${stats.gameEndRevealed}/${PLAYERS}`,
		finalLeaderboardSize: stats.finalLeaderboardSize,
		closedEarly: stats.closedEarly,
		retries: stats.retries,
		errors: Object.fromEntries(stats.errors),
	};
	// The finished round must be saved with every player (pre/post test records)
	let savedOk = true;
	if (!arguments_.game) {
		// Retry: right after hundreds of sockets close, this machine's network can drop the first connection.
		let body = { success: false };
		for (let attempt = 1; attempt <= 4 && !body.success; attempt++) {
			try {
				const response = await fetch(`${BASE}/api/results`, { headers: { 'x-user-id': HOST_USER_ID } });
				body = await response.json();
			} catch (error) {
				console.error(`Results check attempt ${attempt} failed: ${error.cause?.code ?? error.message}`);
				await sleep(3000);
			}
		}
		const saved = body.success ? body.data.find((item) => item.id.startsWith(`${gameId}-`)) : undefined;
		report.savedResult = saved ? { finished: saved.finished, players: saved.playerCount, questionsDone: saved.questionsDone } : 'missing';
		savedOk = !!saved && saved.finished && saved.playerCount === PLAYERS;
	}
	console.log(JSON.stringify(report, undefined, 2));

	const failed =
		!savedOk ||
		result === 'timeout' ||
		stats.joined !== PLAYERS ||
		stats.gameEndRevealed !== PLAYERS ||
		stats.closedEarly > 0 ||
		(!arguments_.game && stats.finalLeaderboardSize !== PLAYERS);
	if (process.env.TEST_REPORT_DIR) {
		writeFileSync(path.join(process.env.TEST_REPORT_DIR, 'results.json'), JSON.stringify({ ...report, passed: !failed }, undefined, 2));
	}
	console.log(failed ? 'LOAD TEST FAILED' : 'LOAD TEST PASSED');
	process.exit(failed ? 1 : 0);
}

try {
	await main();
} catch (error) {
	console.error(error);
	process.exit(1);
}
