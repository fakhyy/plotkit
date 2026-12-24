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
      <div className="bg-info/32 border border-info rounded-lg p-4 space-y-2">
        <p className="font-medium text-sm underline">Demo Credentials</p>
        <div>
          <p className="text-sm">
            <span className="font-medium">Email:</span>{" "}
            <span>demo@plotkit.fakhyy.com</span>
          </p>
          <p className="text-sm">
            <span className="font-medium">Password:</span>{" "}
            <span>12345678</span>
          </p>
        </div>
      </div>
      <LoginForm showForgotPassword={emailEnabled} redirectTo={redirectTo} />
    </AuthLayout>
  );
}
