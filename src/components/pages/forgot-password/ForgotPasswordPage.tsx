import { AuthLayout, AuthLink } from "@/components/layout/auth-layout";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export function ForgotPasswordPage() {
	return (
		<AuthLayout
			title="Forgot your password?"
			description="Enter your email and we'll send you a link to reset it."
			footer={
				<>
					Remembered it? <AuthLink to="/login">Back to sign in</AuthLink>
				</>
			}
		>
			<ForgotPasswordForm />
		</AuthLayout>
	);
}
