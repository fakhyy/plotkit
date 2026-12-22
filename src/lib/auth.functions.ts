import { createServerFn } from "@tanstack/react-start";
import { isEmailEnabled } from "./email";
import { configuredProviders, isRegistrationOpen } from "./registration.server";

export type SocialProvider = "google" | "github";

/** What the sign-in and sign-up screens should offer on this instance. */
export const getAuthOptions = createServerFn({ method: "GET" }).handler(
	async () => ({
		emailEnabled: isEmailEnabled(),
		registrationOpen: await isRegistrationOpen(),
		providers: Object.keys(configuredProviders()) as SocialProvider[],
	}),
);
