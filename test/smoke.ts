import assert from 'node:assert/strict';

import { z } from 'zod';

const base = process.env.TEST_BASE_URL || 'http://localhost:3000';
const home = await fetch(new URL('/', base), { signal: AbortSignal.timeout(30_000) });
assert.equal(home.status, 200);
assert.match(await home.text(), /<div id="root"><\/div>/);
console.log('PASS: homepage responds with HTTP 200 and the React root');

const health = await fetch(new URL('/api/health', base), { signal: AbortSignal.timeout(30_000) });
assert.equal(health.status, 200);
const body = z.object({ success: z.boolean(), data: z.object({ status: z.string() }) }).parse(await health.json());
assert.equal(body.success, true);
assert.equal(body.data.status, 'healthy');
console.log('PASS: health API responds with HTTP 200 and status healthy');
