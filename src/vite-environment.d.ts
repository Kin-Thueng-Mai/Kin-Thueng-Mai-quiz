/* eslint-disable unicorn/prevent-abbreviations */

/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

interface ViteTypeOptions {
	strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
	readonly VITE_TURNSTILE_SITE_KEY: string;
	readonly VITE_SENTRY_DSN: string;
	/** "true" only where the domain has Cloudflare Image Transformations turned on. */
	readonly VITE_IMAGE_RESIZING?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
