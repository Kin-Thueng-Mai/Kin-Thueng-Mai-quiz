import { zValidator } from '@hono/zod-validator';
import { exports } from 'cloudflare:workers';
import { Hono } from 'hono';

import { withRetry } from '../lib/retry-proxy';
import { getUserId, userIdHeaderSchema } from '../lib/validators';

import type { UserStoreDurableObject } from '../durable/user-store';
import type { ApiResponse, GameResult, GameResultSummary } from '@shared/types';

let _userStore: DurableObjectNamespace<UserStoreDurableObject>;
function UserStore() {
	return (_userStore ??= withRetry(exports.UserStoreDurableObject));
}

/** Saved game results of the host (pre-test, post-test, practice). */
export const resultRoutes = new Hono<{ Bindings: never }>()
	.get('/api/results', zValidator('header', userIdHeaderSchema), async (c) => {
		const data = await UserStore()
			.getByName(`user:${getUserId(c)}`)
			.getGameResults();
		return c.json({ success: true, data } satisfies ApiResponse<GameResultSummary[]>);
	})
	.get('/api/results/:id', zValidator('header', userIdHeaderSchema), async (c) => {
		const data = await UserStore()
			.getByName(`user:${getUserId(c)}`)
			.getGameResult(c.req.param('id'));
		if (!data) return c.json({ success: false, error: 'ไม่พบผลการเล่นนี้' }, 404);
		return c.json({ success: true, data } satisfies ApiResponse<GameResult>);
	})
	.delete('/api/results/:id', zValidator('header', userIdHeaderSchema), async (c) => {
		await UserStore()
			.getByName(`user:${getUserId(c)}`)
			.deleteGameResult(c.req.param('id'));
		return c.json({ success: true } satisfies ApiResponse);
	});
