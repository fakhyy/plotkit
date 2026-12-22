import { createFileRoute, redirect } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/pages/forgot-password/ForgotPasswordPage";
import { getEmailEnabled } from "@/lib/email.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/forgot-password")({
	// Password reset needs email; send users back to sign in when it's disabled.
	beforeLoad: async () => {
		if (!(await getEmailEnabled())) throw redirect({ to: "/login" });
	},
	head: () =>
		seo({
			title: "Forgot password",
			description: "Request a link to reset your Plotkit password.",
			path: "/forgot-password",
			noindex: true,
		}),
	component: ForgotPasswordPage,
});
