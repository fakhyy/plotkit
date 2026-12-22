import { useState } from "react";
import { LoginForm } from "@/components/pages/login/LoginForm";
import { SignUpForm } from "@/components/pages/sign-up/SignUpForm";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogDescription,
	DialogHeader,
	DialogPanel,
	DialogPopup,
	DialogTitle,
} from "@/components/ui/dialog";

/**
 * Signs in without leaving the editor, so a guest keeps unsaved edits.
 * Google / GitHub are left out here: they redirect away from the page.
 */
export function AuthDialog({
	registrationOpen,
	close,
	done,
}: {
	/** When false, only sign-in is offered. */
	registrationOpen: boolean;
	close: () => void;
	done: (name: string) => void;
}) {
	const [signup, setSignup] = useState(registrationOpen);
	const onSuccess = (user: { name: string }) => done(user.name);

	return (
		<Dialog open onOpenChange={(open) => !open && close()}>
			<DialogPopup className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle>
						{signup ? "Create your account" : "Welcome back"}
					</DialogTitle>
					<DialogDescription>
						Save charts to your workspace and publish them anywhere.
					</DialogDescription>
				</DialogHeader>
				<DialogPanel className="flex flex-col gap-2">
					{signup ? (
						<SignUpForm onSuccess={onSuccess} />
					) : (
						<LoginForm showForgotPassword={false} onSuccess={onSuccess} />
					)}
					{registrationOpen && (
						<Button variant="link" onClick={() => setSignup(!signup)}>
							{signup
								? "Already have an account? Sign in"
								: "Create an account"}
						</Button>
					)}
				</DialogPanel>
			</DialogPopup>
		</Dialog>
	);
}
