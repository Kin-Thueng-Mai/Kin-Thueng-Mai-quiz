/**
 * Talks to the Google Apps Script web app that reads and writes the evaluation sheet.
 */
import { z } from 'zod';

/** Web app URL from Apps Script "Deploy" (ends with /exec). See apps-script/README.md. */
const SCRIPT_URL: string =
	'https://script.google.com/macros/s/AKfycbxTxih3bDvNLw_u-0f8NNyNhtvCX5fVWgA5e3l5Xt_NrRx8UnAj887wgD8Z84tzbrhs/exec';

const replySchema = z.discriminatedUnion('ok', [
	z.object({ ok: z.literal(true), data: z.unknown() }),
	z.object({ ok: z.literal(false), code: z.string() }),
]);

const ERRORS = {
	not_configured: { status: 503, message: 'ยังไม่ได้ใส่ URL ของ Apps Script' },
	busy: { status: 503, message: 'มีผู้ส่งพร้อมกันจำนวนมาก ลองอีกครั้ง' },
	not_found: { status: 404, message: 'ไม่พบรอบอบรมนี้' },
	closed: { status: 409, message: 'รอบอบรมนี้ไม่ได้เปิดรับคำตอบ' },
	upstream: { status: 502, message: 'บันทึกหรืออ่าน Google Sheets ไม่สำเร็จ ลองอีกครั้ง' },
} as const;

export class EvaluationStoreError extends Error {
	readonly status: (typeof ERRORS)[keyof typeof ERRORS]['status'];

	constructor(code: keyof typeof ERRORS) {
		super(ERRORS[code].message);
		this.status = ERRORS[code].status;
	}
}

export async function callEvaluationStore<T>(action: string, payload: object, schema: z.ZodType<T>): Promise<T> {
	if (!SCRIPT_URL) throw new EvaluationStoreError('not_configured');

	let body: unknown;
	try {
		// Apps Script answers a POST with a redirect to the result, which fetch follows
		const response = await fetch(SCRIPT_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ action, payload }),
			signal: AbortSignal.timeout(30_000),
		});
		body = await response.json();
	} catch (error) {
		// An Apps Script failure or a wrong deployment setting returns an HTML page
		console.error(`[Evaluation] ${action} failed: ${String(error)}`);
		throw new EvaluationStoreError('upstream');
	}

	const reply = replySchema.safeParse(body);
	if (reply.success && !reply.data.ok) {
		const { code } = reply.data;
		if (code === 'busy' || code === 'not_found' || code === 'closed') throw new EvaluationStoreError(code);
		console.error(`[Evaluation] ${action} refused: ${code}`);
		throw new EvaluationStoreError('upstream');
	}

	const data = reply.success && reply.data.ok ? schema.safeParse(reply.data.data) : undefined;
	if (!data?.success) {
		console.error(`[Evaluation] ${action} returned an unexpected shape`);
		throw new EvaluationStoreError('upstream');
	}
	return data.data;
}
