import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { ResetPasswordPage } from "@/components/pages/reset-password/ResetPasswordPage";
import { getEmailEnabled } from "@/lib/email.functions";
import { seo } from "@/lib/seo";

// better-auth redirects here with `?token=...` (or `?error=INVALID_TOKEN`).
const searchSchema = z.object({
	token: z.string().optional(),
	error: z.string().optional(),
});

export const Route = createFileRoute("/reset-password")({
	validateSearch: searchSchema,
	// Password reset needs email; send users back to sign in when it's disabled.
	beforeLoad: async () => {
		if (!(await getEmailEnabled())) throw redirect({ to: "/login" });
	},
	head: () => {
		const tags = seo({
			title: "Reset password",
			description: "Choose a new password for your Plotkit account.",
			// Token-free path, so the reset token never ends up in og:url.
			path: "/reset-password",
			noindex: true,
		});
		return {
			...tags,
			// The URL carries the reset token; don't leak it via the Referer header.
			meta: [...tags.meta, { name: "referrer", content: "no-referrer" }],
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { token, error } = Route.useSearch();
	return <ResetPasswordPage token={token} error={error} />;
}
