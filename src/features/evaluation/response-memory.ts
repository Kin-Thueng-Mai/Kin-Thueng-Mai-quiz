import { z } from 'zod';

/**
 * Remembers on this phone which answer id belongs to a training round and whether it was saved,
 * so a reload or a second tap does not create a second row. Nothing here identifies the person.
 */
const storedResponseSchema = z.object({ responseId: z.uuid(), sent: z.boolean() });
type StoredResponse = z.infer<typeof storedResponseSchema>;

const storageKey = (trainingId: string) => `evaluation:${trainingId}`;

/** crypto.randomUUID only exists on https and localhost; phones testing over the LAN need the fallback. */
export function createResponseId(): string {
	if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	bytes[6] = (bytes[6]! & 0x0f) | 0x40;
	bytes[8] = (bytes[8]! & 0x3f) | 0x80;
	const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function save(trainingId: string, response: StoredResponse) {
	try {
		localStorage.setItem(storageKey(trainingId), JSON.stringify(response));
	} catch {
		// Private mode: the form still works, only the reload protection is lost
	}
}

export function loadResponse(trainingId: string): StoredResponse {
	try {
		const stored = storedResponseSchema.safeParse(JSON.parse(localStorage.getItem(storageKey(trainingId)) ?? 'null'));
		if (stored.success) return stored.data;
	} catch {
		// Unreadable value: start over
	}
	const response = { responseId: createResponseId(), sent: false };
	save(trainingId, response);
	return response;
}

export function markSent(trainingId: string, responseId: string) {
	save(trainingId, { responseId, sent: true });
}

export function forgetResponse(trainingId: string) {
	try {
		localStorage.removeItem(storageKey(trainingId));
	} catch {
		// Nothing stored
	}
}
