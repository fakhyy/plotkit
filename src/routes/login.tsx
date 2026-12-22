import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { LoginPage } from "@/components/pages/login/LoginPage";
import { getAuthOptions } from "@/lib/auth.functions";
import { getViewer } from "@/lib/charts.functions";
import { safeNext } from "@/lib/next";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/login")({
	// `redirect` is where to go after signing in; only same-site paths count.
	// `error` comes back from a failed Google / GitHub sign-in.
	validateSearch: z.object({
		redirect: z.string().optional(),
		error: z.string().optional(),
	}),
	beforeLoad: async ({ search }) => {
		const redirectTo = safeNext(search.redirect);
		if (await getViewer()) throw redirect({ href: redirectTo });
		return { redirectTo };
	},
	loader: async ({ context }) => ({
		...(await getAuthOptions()),
		redirectTo: context.redirectTo,
	}),
	head: () =>
		seo({
			title: "Sign in",
			description:
				"Sign in to your Plotkit account with email, Google or GitHub.",
			path: "/login",
		}),
	component: RouteComponent,
});

function RouteComponent() {
	const options = Route.useLoaderData();
	const { error } = Route.useSearch();
	return <LoginPage {...options} error={oauthMessage(error)} />;
}

/** Turns better-auth's `?error=<code>` into something a person can act on. */
function oauthMessage(code?: string) {
	if (!code) return undefined;
	if (code === "REGISTRATION_CLOSED") {
		return "New accounts can't be created on this Plotkit instance. Sign in with an existing account.";
	}
	if (code === "account_not_linked" || code.includes("linked")) {
		return "That email already belongs to an account. Sign in with the method you used before.";
	}
	return `Could not sign you in (${code.replaceAll("_", " ").toLowerCase()}). Please try again.`;
}
