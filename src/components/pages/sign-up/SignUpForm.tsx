import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { FormAlert, useAppForm } from "@/components/form";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";

const signUpSchema = z
	.object({
		name: z.string().trim().min(1, "Please enter your name."),
		email: z.email("Please enter a valid email."),
		password: z.string().min(8, "Password must be at least 8 characters."),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match.",
		path: ["confirmPassword"],
	});

export function SignUpForm({
	redirectTo = "/dashboard",
	onSuccess,
}: {
	/** Where to go after signing up (a same-site path). */
	redirectTo?: string;
	/** Called instead of navigating, e.g. by the editor's sign-in dialog. */
	onSuccess?: (user: { name: string }) => void;
} = {}) {
	const navigate = useNavigate();
	const [serverError, setServerError] = useState<string | null>(null);

	const form = useAppForm({
		defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
		validators: { onChange: signUpSchema },
		onSubmit: async ({ value }) => {
			setServerError(null);
			const { data, error } = await authClient.signUp.email({
				name: value.name.trim(),
				email: value.email,
				password: value.password,
			});
			if (error) {
				setServerError(error.message ?? "Could not create your account.");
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

			<form.AppField name="name">
				{(field) => (
					<field.TextField
						label="Name"
						autoComplete="name"
						placeholder="Jane Doe"
					/>
				)}
			</form.AppField>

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
						autoComplete="new-password"
						placeholder="At least 8 characters"
					/>
				)}
			</form.AppField>

			<form.AppField name="confirmPassword">
				{(field) => (
					<field.PasswordField
						label="Confirm password"
						autoComplete="new-password"
						placeholder="Repeat your password"
					/>
				)}
			</form.AppField>

			<form.AppForm>
				<form.SubmitButton>Create account</form.SubmitButton>
			</form.AppForm>
		</Form>
	);
}
