import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { db } from "../db/index";
import { isEmailEnabled, sendResetPasswordEmail } from "./email";
import { env } from "./env";
import { configuredProviders, isRegistrationOpen } from "./registration.server";

export const auth = betterAuth({
	baseURL: env.BETTER_AUTH_URL,
	secret: env.BETTER_AUTH_SECRET,

	database: drizzleAdapter(db, { provider: "pg" }),

	emailAndPassword: {
		enabled: true,
		// Password reset needs email, so it's only enabled when Resend is configured.
		...(isEmailEnabled()
			? {
					sendResetPassword: async ({ user, url }) => {
						// Not awaited, so the response time doesn't reveal whether the
						// account exists.
						void sendResetPasswordEmail({
							to: user.email,
							name: user.name,
							url,
						}).catch((error) => {
							console.error("Failed to send reset password email", error);
						});
					},
				}
			: {}),
	},

	// Google and GitHub are offered only when configured (see .env.example).
	socialProviders: configuredProviders(),

	databaseHooks: {
		user: {
			create: {
				// Covers email sign-up and first-time Google / GitHub sign-in.
				before: async () => {
					if (!(await isRegistrationOpen())) {
						throw new APIError("FORBIDDEN", {
							code: "REGISTRATION_CLOSED",
							message:
								"New accounts can't be created on this Plotkit instance.",
						});
					}
				},
			},
		},
	},

	plugins: [tanstackStartCookies()],
});
