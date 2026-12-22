import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { SignUpPage } from "@/components/pages/sign-up/SignUpPage";
import { getAuthOptions } from "@/lib/auth.functions";
import { getViewer } from "@/lib/charts.functions";
import { safeNext } from "@/lib/next";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/sign-up")({
	// `redirect` is where to go after signing up; only same-site paths count.
	validateSearch: z.object({ redirect: z.string().optional() }),
	beforeLoad: async ({ search }) => {
		const redirectTo = safeNext(search.redirect);
		if (await getViewer()) throw redirect({ href: redirectTo });
		return { redirectTo };
	},
	loader: async ({ context }) => {
		const { registrationOpen, providers } = await getAuthOptions();
		return { registrationOpen, providers, redirectTo: context.redirectTo };
	},
	head: () =>
		seo({
			title: "Create an account",
			description:
				"Create your Plotkit account with email, Google or GitHub and start saving, publishing and embedding charts.",
			path: "/sign-up",
		}),
	component: RouteComponent,
});

function RouteComponent() {
	return <SignUpPage {...Route.useLoaderData()} />;
}
