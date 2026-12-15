import { afterEach, describe, expect, it, vi } from 'vitest';

import { getOptimizedImageUrl } from './image-optimization';

describe('getOptimizedImageUrl', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('keeps the picture path when resizing is not turned on', () => {
		vi.stubEnv('DEV', false);
		vi.stubEnv('VITE_IMAGE_RESIZING', '');
		expect(getOptimizedImageUrl('/images/ai/rice-top.webp', { width: 1280 })).toBe('/images/ai/rice-top.webp');
	});

	it('goes through cdn-cgi when resizing is turned on', () => {
		vi.stubEnv('DEV', false);
		vi.stubEnv('VITE_IMAGE_RESIZING', 'true');
		expect(getOptimizedImageUrl('/images/ai/rice-top.webp', { width: 1280 })).toBe(
			'/cdn-cgi/image/width=1280,format=auto/images/ai/rice-top.webp',
		);
	});
});
