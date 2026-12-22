import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

const isProduction = import.meta.env.PROD;

export const env = createEnv({
	/**
	 * Lets `vite build` run without secrets (e.g. in the Docker build stage).
	 * Never set this at runtime: defaults and parsing are skipped too.
	 */
	skipValidation:
		typeof process !== "undefined" && !!process.env.SKIP_ENV_VALIDATION,

	/**
	 * Server-only variables. Accessing these in the browser throws.
	 */
	server: {
		SERVER_URL: z.url().optional(),

		// Database
		DATABASE_URL: z.url(),

		// Better Auth
		BETTER_AUTH_URL: z.url(),
		// better-auth falls back to a dev-only secret, so only require it in production.
		BETTER_AUTH_SECRET: isProduction
			? z.string().min(32)
			: z.string().min(32).optional(),

		// OAuth (optional): a provider is offered only when both its values are set.
		GOOGLE_CLIENT_ID: z.string().min(1).optional(),
		GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
		GITHUB_CLIENT_ID: z.string().min(1).optional(),
		GITHUB_CLIENT_SECRET: z.string().min(1).optional(),

		// Registration: by default only the first account can be created, so a
		// self-hosted instance isn't open to strangers. `true` lets anyone sign up.
		MULTI_USER: z.stringbool().default(false),

		// Email: Resend (optional)
		RESEND_API_KEY: z
			.string()
			.startsWith("re_", "RESEND_API_KEY must start with 're_'.")
			.optional(),
		// Sender address. `onboarding@resend.dev` works without a verified domain,
		// but Resend only delivers it to your own account's email address.
		EMAIL_FROM: z.string().min(1).default("Plotkit <onboarding@resend.dev>"),
	},

	/**
	 * The prefix that client-side variables must have. This is enforced both at
	 * a type-level and at runtime.
	 */
	clientPrefix: "VITE_",

	client: {
		VITE_APP_TITLE: z.string().min(1).optional(),
		// Public origin of the site, used for canonical URLs and the sitemap.
		VITE_SITE_URL: z.url().default("http://localhost:3000"),
	},

	/**
	 * Vite only exposes `VITE_`-prefixed variables on `import.meta.env`, so
	 * server variables are read from `process.env` (which doesn't exist in the
	 * browser, hence the guard).
	 */
	runtimeEnv: {
		...(typeof process !== "undefined" ? process.env : {}),
		...import.meta.env,
	},

	/**
	 * Treat `KEY=` in a .env file as undefined rather than an empty string, so
	 * optional values and defaults behave as expected.
	 */
	emptyStringAsUndefined: true,
});

export type Env = typeof env;
