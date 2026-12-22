import { MailCheckIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { FormAlert, useAppForm } from "@/components/form";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";

const forgotPasswordSchema = z.object({
	email: z.email("Please enter a valid email."),
});

export function ForgotPasswordForm() {
	const [serverError, setServerError] = useState<string | null>(null);
	const [sentTo, setSentTo] = useState<string | null>(null);

	const form = useAppForm({
		defaultValues: { email: "" },
		validators: { onChange: forgotPasswordSchema },
		onSubmit: async ({ value }) => {
			setServerError(null);
			const { error } = await authClient.requestPasswordReset({
				email: value.email,
				redirectTo: "/reset-password",
			});
			if (error) {
				setServerError(error.message ?? "Could not send the reset link.");
				return;
			}
			setSentTo(value.email);
		},
	});

	if (sentTo) {
		return (
			<div className="flex flex-col items-center gap-3 rounded-lg border bg-muted/40 p-6 text-center">
				<MailCheckIcon className="size-8 text-muted-foreground" />
				<p className="text-sm">
					If an account exists for <strong>{sentTo}</strong>, you&apos;ll
					receive a link to reset your password shortly.
				</p>
			</div>
		);
	}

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

			<form.AppForm>
				<form.SubmitButton>Send reset link</form.SubmitButton>
			</form.AppForm>
		</Form>
	);
}
