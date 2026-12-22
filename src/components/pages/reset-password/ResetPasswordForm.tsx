import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { FormAlert, useAppForm } from "@/components/form";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";

const resetPasswordSchema = z
	.object({
		newPassword: z.string().min(8, "Password must be at least 8 characters."),
		confirmPassword: z.string(),
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: "Passwords do not match.",
		path: ["confirmPassword"],
	});

export function ResetPasswordForm({ token }: { token: string }) {
	const navigate = useNavigate();
	const [serverError, setServerError] = useState<string | null>(null);

	const form = useAppForm({
		defaultValues: { newPassword: "", confirmPassword: "" },
		validators: { onChange: resetPasswordSchema },
		onSubmit: async ({ value }) => {
			setServerError(null);
			const { error } = await authClient.resetPassword({
				newPassword: value.newPassword,
				token,
			});
			if (error) {
				setServerError(error.message ?? "Could not reset your password.");
				return;
			}
			await navigate({ to: "/login" });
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

			<form.AppField name="newPassword">
				{(field) => (
					<field.PasswordField
						label="New password"
						autoComplete="new-password"
						placeholder="At least 8 characters"
					/>
				)}
			</form.AppField>

			<form.AppField name="confirmPassword">
				{(field) => (
					<field.PasswordField
						label="Confirm new password"
						autoComplete="new-password"
						placeholder="Repeat your new password"
					/>
				)}
			</form.AppField>

			<form.AppForm>
				<form.SubmitButton>Reset password</form.SubmitButton>
			</form.AppForm>
		</Form>
	);
}
