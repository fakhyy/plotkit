import { useState } from "react";
import { GithubIcon, GoogleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { SocialProvider as Provider } from "@/lib/auth.functions";
import { authClient } from "@/lib/auth-client";

const PROVIDERS = [
	{ id: "google", label: "Continue with Google", icon: GoogleIcon },
	{ id: "github", label: "Continue with GitHub", icon: GithubIcon },
] as const satisfies ReadonlyArray<{
	id: Provider;
	label: string;
	icon: unknown;
}>;

export function SocialAuthButtons({
	providers,
	callbackURL = "/",
	onError,
}: {
	/** The providers configured on the server. */
	providers: Provider[];
	callbackURL?: string;
	onError?: (message: string) => void;
}) {
	const [pending, setPending] = useState<Provider | null>(null);

	const signIn = async (provider: Provider) => {
		setPending(provider);
		const { error } = await authClient.signIn.social({
			provider,
			callbackURL,
			// Failures in the provider round trip (e.g. registration closed) come
			// back to the sign-in page as `?error=<code>`.
			errorCallbackURL: `/login?${new URLSearchParams({ redirect: callbackURL })}`,
		});
		// On success the browser is redirected to the provider, so only reset on error.
		if (error) {
			setPending(null);
			onError?.(error.message ?? `Could not continue with ${provider}.`);
		}
	};

	return (
		<div className="flex flex-col gap-2">
			{PROVIDERS.filter(({ id }) => providers.includes(id)).map(
				({ id, label, icon: Icon }) => (
					<Button
						key={id}
						variant="outline"
						className="w-full"
						loading={pending === id}
						disabled={pending !== null}
						onClick={() => signIn(id)}
					>
						<Icon aria-hidden="true" />
						{label}
					</Button>
				),
			)}
		</div>
	);
}
