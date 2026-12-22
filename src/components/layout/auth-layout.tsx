import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import logo from "@/assets/plotkit.svg";
import { FormAlert } from "@/components/form";
import { SocialAuthButtons } from "@/components/widgets/social-auth-buttons";
import { ThemeToggle } from "@/components/widgets/theme-toggle";
import type { SocialProvider } from "@/lib/auth.functions";

export function AuthLayout({
	title,
	description,
	children,
	footer,
	providers = [],
	socialCallbackURL = "/dashboard",
	socialError: initialSocialError = null,
}: {
	title: ReactNode;
	description?: ReactNode;
	children: ReactNode;
	/** Rendered under the form, e.g. "Don't have an account? Sign up". */
	footer?: ReactNode;
	/** Google / GitHub buttons under an "OR" divider; none hides the section. */
	providers?: SocialProvider[];
	/** Where Google / GitHub sign-in returns to. */
	socialCallbackURL?: string;
	/** An error to show on load, e.g. from a failed Google / GitHub sign-in. */
	socialError?: string | null;
}) {
	const [socialError, setSocialError] = useState(initialSocialError);

	return (
		<div className="flex min-h-svh flex-col bg-background">
			<header className="flex h-16 items-center justify-between px-4 sm:px-6">
				<Link
					to="/"
					className="flex items-center gap-2 rounded-md font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<img src={logo} alt="" className="size-7" />
					<span>Plotkit</span>
				</Link>
				<ThemeToggle />
			</header>

			<main className="flex flex-1 items-center justify-center px-4 py-10">
				<div className="flex w-full max-w-xs flex-col gap-6">
					<div className="flex flex-col gap-1.5 text-center">
						<h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
						{description && (
							<p className="text-muted-foreground text-sm">{description}</p>
						)}
					</div>

					{providers.length === 0 && <FormAlert message={socialError} />}

					{children}

					{providers.length > 0 && (
						<>
							<AuthDivider />
							<FormAlert message={socialError} />
							<SocialAuthButtons
								providers={providers}
								callbackURL={socialCallbackURL}
								onError={setSocialError}
							/>
						</>
					)}

					{footer && (
						<p className="text-center text-muted-foreground text-sm">
							{footer}
						</p>
					)}
				</div>
			</main>
		</div>
	);
}

/** "———— OR ————" divider. */
function AuthDivider({ children = "OR" }: { children?: ReactNode }) {
	return (
		<div className="flex items-center gap-3 text-muted-foreground text-xs uppercase">
			<span className="h-px flex-1 bg-border" />
			{children}
			<span className="h-px flex-1 bg-border" />
		</div>
	);
}

export function AuthLink({
	to,
	redirect,
	children,
}: {
	to: "/login" | "/sign-up" | "/forgot-password";
	/** Carried over so the user still lands where they were headed. */
	redirect?: string;
	children: ReactNode;
}) {
	return (
		<Link
			to={to}
			search={redirect ? { redirect } : {}}
			className="font-medium text-foreground underline-offset-4 hover:underline"
		>
			{children}
		</Link>
	);
}
