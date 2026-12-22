import { FormAlert } from "@/components/form";
import { AuthLayout, AuthLink } from "@/components/layout/auth-layout";
import { ResetPasswordForm } from "./ResetPasswordForm";

export function ResetPasswordPage({
	token,
	error,
}: {
	token?: string;
	error?: string;
}) {
	const isInvalid = !token || Boolean(error);

	return (
		<AuthLayout
			title="Reset your password"
			description={
				isInvalid ? undefined : "Choose a new password for your account."
			}
			footer={
				isInvalid ? (
					<AuthLink to="/forgot-password">Request a new reset link</AuthLink>
				) : (
					<AuthLink to="/login">Back to sign in</AuthLink>
				)
			}
		>
			{isInvalid ? (
				<FormAlert message="This password reset link is invalid or has expired." />
			) : (
				<ResetPasswordForm token={token} />
			)}
		</AuthLayout>
	);
}
