import { AuthLayout, AuthLink } from "@/components/layout/auth-layout";
import type { SocialProvider } from "@/lib/auth.functions";
import { LoginForm } from "./LoginForm";

export function LoginPage({
	emailEnabled,
	registrationOpen,
	providers,
	redirectTo,
	error,
}: {
	emailEnabled: boolean;
	registrationOpen: boolean;
	providers: SocialProvider[];
	redirectTo: string;
	/** A message from a failed Google / GitHub sign-in. */
	error?: string;
}) {
	return (
		<AuthLayout
			title="Welcome back"
			description="Sign in to manage and publish your charts."
			providers={providers}
			socialCallbackURL={redirectTo}
			socialError={error}
			footer={
				registrationOpen && (
					<>
						Don&apos;t have an account?{" "}
						<AuthLink to="/sign-up" redirect={redirectTo}>
							Sign up
						</AuthLink>
					</>
				)
			}
		>
			<LoginForm showForgotPassword={emailEnabled} redirectTo={redirectTo} />
		</AuthLayout>
	);
}
