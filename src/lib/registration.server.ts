import { db } from "@/db/index";
import { user } from "@/db/schema";
import { env } from "./env";

/**
 * Whether a new account may be created. With `MULTI_USER` unset, only the
 * first account can: the person setting up the instance.
 */
export async function isRegistrationOpen() {
	if (env.MULTI_USER) return true;
	const [someone] = await db.select({ id: user.id }).from(user).limit(1);
	return !someone;
}

/** OAuth providers that have both a client id and a secret configured. */
export function configuredProviders() {
	return {
		...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
			? {
					google: {
						clientId: env.GOOGLE_CLIENT_ID,
						clientSecret: env.GOOGLE_CLIENT_SECRET,
					},
				}
			: {}),
		...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
			? {
					github: {
						clientId: env.GITHUB_CLIENT_ID,
						clientSecret: env.GITHUB_CLIENT_SECRET,
					},
				}
			: {}),
	};
}
