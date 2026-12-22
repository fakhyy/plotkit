import { AuthLayout, AuthLink } from "@/components/layout/auth-layout";
import type { SocialProvider } from "@/lib/auth.functions";
import { SignUpForm } from "./SignUpForm";

export function SignUpPage({
	registrationOpen,
	providers,
	redirectTo,
}: {
	registrationOpen: boolean;
	providers: SocialProvider[];
	redirectTo: string;
}) {
	const footer = (
		<>
			Already have an account?{" "}
			<AuthLink to="/login" redirect={redirectTo}>
				Sign in
			</AuthLink>
		</>
	);

	if (!registrationOpen) {
		return (
			<AuthLayout
				title="Registration is closed"
				description="This Plotkit instance isn't accepting new accounts. Ask its owner for access, or host your own."
				footer={footer}
			>
				{null}
			</AuthLayout>
		);
	}

	return (
		<AuthLayout
			title="Create an account"
			description="Save charts to your workspace and publish them anywhere."
			providers={providers}
			socialCallbackURL={redirectTo}
			footer={footer}
		>
			<SignUpForm redirectTo={redirectTo} />
		</AuthLayout>
	);
}
