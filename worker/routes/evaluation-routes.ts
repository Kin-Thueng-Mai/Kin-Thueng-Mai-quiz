import { zValidator } from '@hono/zod-validator';
import { env } from 'cloudflare:workers';
import { Hono } from 'hono';
import { z } from 'zod';

import {
	EVALUATION_FORM_VERSION,
	createTrainingSchema,
	evaluationSubmissionSchema,
	questionDictionary,
	summarizeEvaluation,
	toEvaluationRow,
	trainingIdSchema,
	trainingSessionSchema,
	trainingStatusSchema,
} from '@shared/evaluation';

import { EvaluationStoreError, callEvaluationStore } from '../lib/evaluation-store';

import type { EvaluationSummary, PublicTraining, TrainingSession } from '@shared/evaluation';
import type { ApiResponse } from '@shared/types';
import type { Context } from 'hono';

const trainingParameterSchema = z.object({ trainingId: trainingIdSchema });

const listedSessionSchema = trainingSessionSchema.extend({ responses: z.number() });
const responsesSchema = z.object({
	session: trainingSessionSchema,
	rows: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
});

type ListedTraining = z.infer<typeof listedSessionSchema>;

/*
 * A whole room opens the form within seconds of each other, more than Apps Script can answer at once.
 * The round's state is therefore kept in KV, written whenever the organizer opens or closes it.
 */
const sessionKey = (trainingId: string) => `evaluation:session:${trainingId}`;
/** The round that phones are sent to when a game ends. Expires so a forgotten round stops popping up. */
const OPEN_KEY = 'evaluation:open';
const OPEN_TTL_SECONDS = 12 * 60 * 60;

async function rememberSession(session: TrainingSession) {
	await env.KV_SYNC.put(sessionKey(session.trainingId), JSON.stringify(session), { expirationTtl: OPEN_TTL_SECONDS });
}

async function readSession(trainingId: string): Promise<TrainingSession> {
	const cached = trainingSessionSchema.safeParse(await env.KV_SYNC.get(sessionKey(trainingId), 'json'));
	if (cached.success) return cached.data;
	const session = await callEvaluationStore('getSession', { trainingId }, trainingSessionSchema);
	await rememberSession(session);
	return session;
}

async function announceStatus(session: TrainingSession) {
	await rememberSession(session);
	if (session.status === 'open') {
		await env.KV_SYNC.put(OPEN_KEY, session.trainingId, { expirationTtl: OPEN_TTL_SECONDS });
	} else if ((await env.KV_SYNC.get(OPEN_KEY)) === session.trainingId) {
		await env.KV_SYNC.delete(OPEN_KEY);
	}
}

function storeFailure(c: Context, error: unknown) {
	if (!(error instanceof EvaluationStoreError)) throw error;
	return c.json({ success: false, error: error.message } satisfies ApiResponse<never>, error.status);
}

export const evaluationRoutes = new Hono<{ Bindings: never }>()
	// ---- Participants: no login, anonymous ----
	// Must stay above /:trainingId
	.get('/api/evaluations/current', async (c) => {
		const trainingId = await env.KV_SYNC.get(OPEN_KEY);
		return c.json({ success: true, data: { trainingId } } satisfies ApiResponse<{ trainingId: string | null }>);
	})
	.get('/api/evaluations/:trainingId', zValidator('param', trainingParameterSchema), async (c) => {
		try {
			const { trainingId, name, date, venue, status } = await readSession(c.req.valid('param').trainingId);
			return c.json({ success: true, data: { trainingId, name, date, venue, status } } satisfies ApiResponse<PublicTraining>);
		} catch (error) {
			return storeFailure(c, error);
		}
	})
	.post(
		'/api/evaluations/:trainingId/responses',
		zValidator('param', trainingParameterSchema),
		zValidator('json', evaluationSubmissionSchema),
		async (c) => {
			const { trainingId } = c.req.valid('param');
			const submission = c.req.valid('json');
			try {
				await callEvaluationStore(
					'submit',
					{
						trainingId,
						responseId: submission.responseId,
						formVersion: submission.formVersion,
						answers: toEvaluationRow(submission),
					},
					z.object({ responseId: z.string() }),
				);
				return c.json({ success: true } satisfies ApiResponse);
			} catch (error) {
				return storeFailure(c, error);
			}
		},
	)

	// ---- Organizer ----
	.get('/api/evaluation-admin/sessions', async (c) => {
		try {
			const data = await callEvaluationStore('listSessions', {}, z.array(listedSessionSchema));
			return c.json({ success: true, data } satisfies ApiResponse<ListedTraining[]>);
		} catch (error) {
			return storeFailure(c, error);
		}
	})
	.post('/api/evaluation-admin/sessions', zValidator('json', createTrainingSchema), async (c) => {
		try {
			const data = await callEvaluationStore(
				'createSession',
				{ ...c.req.valid('json'), formVersion: EVALUATION_FORM_VERSION, questions: questionDictionary() },
				trainingSessionSchema,
			);
			return c.json({ success: true, data } satisfies ApiResponse<TrainingSession>);
		} catch (error) {
			return storeFailure(c, error);
		}
	})
	.put(
		'/api/evaluation-admin/sessions/:trainingId/status',
		zValidator('param', trainingParameterSchema),
		zValidator('json', z.object({ status: trainingStatusSchema })),
		async (c) => {
			const { trainingId } = c.req.valid('param');
			try {
				const data = await callEvaluationStore('setStatus', { trainingId, ...c.req.valid('json') }, trainingSessionSchema);
				await announceStatus(data);
				return c.json({ success: true, data } satisfies ApiResponse<TrainingSession>);
			} catch (error) {
				return storeFailure(c, error);
			}
		},
	)
	.get('/api/evaluation-admin/sessions/:trainingId/summary', zValidator('param', trainingParameterSchema), async (c) => {
		try {
			const { rows } = await callEvaluationStore('listResponses', c.req.valid('param'), responsesSchema);
			return c.json({ success: true, data: summarizeEvaluation(rows) } satisfies ApiResponse<EvaluationSummary>);
		} catch (error) {
			return storeFailure(c, error);
		}
	});
