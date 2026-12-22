import { useHydrated } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useFormContext } from "./form-context";

export function SubmitButton({
	children,
	...props
}: Omit<ButtonProps, "type" | "loading"> & { children: ReactNode }) {
	const form = useFormContext();
	// Before hydration a click would submit the form natively, without our
	// handler; keep the button disabled until React has taken over.
	const hydrated = useHydrated();

	return (
		<form.Subscribe selector={(state) => state.isSubmitting}>
			{(isSubmitting) => (
				<Button
					className="w-full"
					{...props}
					type="submit"
					loading={isSubmitting}
					disabled={!hydrated || isSubmitting || props.disabled}
				>
					{children}
				</Button>
			)}
		</form.Subscribe>
	);
}
