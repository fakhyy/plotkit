import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { FormAlert, useAppForm } from "@/components/form";
import { AuthLink } from "@/components/layout/auth-layout";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
	email: z.email("Please enter a valid email."),
	password: z.string().min(1, "Please enter your password."),
});

export function LoginForm({
	showForgotPassword,
	redirectTo = "/dashboard",
	onSuccess,
}: {
	showForgotPassword: boolean;
	/** Where to go after signing in (a same-site path). */
	redirectTo?: string;
	/** Called instead of navigating, e.g. by the editor's sign-in dialog. */
	onSuccess?: (user: { name: string }) => void;
}) {
	const navigate = useNavigate();
	const [serverError, setServerError] = useState<string | null>(null);

	const form = useAppForm({
		defaultValues: { email: "", password: "" },
		validators: { onChange: loginSchema },
		onSubmit: async ({ value }) => {
			setServerError(null);
			const { data, error } = await authClient.signIn.email(value);
			if (error) {
				setServerError(error.message ?? "Could not sign you in.");
				return;
			}
			if (onSuccess) onSuccess(data.user);
			else await navigate({ href: redirectTo });
		},
	});

	return (
		<Form
			// POST, so a native submission never puts credentials in the URL.
			method="post"
			noValidate
			className="flex w-full flex-col gap-4"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<FormAlert message={serverError} />

			<form.AppField name="email">
				{(field) => (
					<field.TextField
						label="Email"
						type="email"
						autoComplete="email"
						placeholder="you@example.com"
					/>
				)}
			</form.AppField>

			<form.AppField name="password">
				{(field) => (
					<field.PasswordField
						label="Password"
						autoComplete="current-password"
						placeholder="Enter your password"
						labelAction={
							showForgotPassword && (
								<span className="text-sm">
									<AuthLink to="/forgot-password">Forgot password?</AuthLink>
								</span>
							)
						}
					/>
				)}
			</form.AppField>

			<form.AppForm>
				<form.SubmitButton>Sign in</form.SubmitButton>
			</form.AppForm>
		</Form>
	);
}
