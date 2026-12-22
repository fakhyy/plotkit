import { useSelector } from "@tanstack/react-form";
import type { ReactNode } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, type InputProps } from "@/components/ui/input";
import { PasswordInput } from "@/components/widgets/password-input";
import { getErrorMessages } from "./field-errors";
import { useFieldContext } from "./form-context";

type TextFieldProps = Omit<
	InputProps,
	"value" | "defaultValue" | "onValueChange" | "onBlur" | "name"
> & {
	label: ReactNode;
	/** Rendered at the end of the label row, e.g. a "Forgot password?" link. */
	labelAction?: ReactNode;
};

function useFieldState() {
	const field = useFieldContext<string>();
	const isSubmitting = useSelector(field.form.store, (s) => s.isSubmitting);
	const submissionAttempts = useSelector(
		field.form.store,
		(s) => s.submissionAttempts,
	);

	const { isBlurred, errors } = field.state.meta;
	const messages =
		isBlurred || submissionAttempts > 0 ? getErrorMessages(errors) : [];

	return { field, isSubmitting, messages };
}

function FieldShell({
	label,
	labelAction,
	invalid,
	disabled,
	name,
	messages,
	children,
}: {
	label: ReactNode;
	labelAction?: ReactNode;
	invalid: boolean;
	disabled: boolean;
	name: string;
	messages: string[];
	children: ReactNode;
}) {
	return (
		<Field name={name} invalid={invalid} disabled={disabled}>
			<div className="flex w-full items-center justify-between gap-2">
				<FieldLabel>{label}</FieldLabel>
				{labelAction}
			</div>
			{children}
			{messages.map((message) => (
				<FieldError key={message} match>
					{message}
				</FieldError>
			))}
		</Field>
	);
}

export function TextField({ label, labelAction, ...props }: TextFieldProps) {
	const { field, isSubmitting, messages } = useFieldState();

	return (
		<FieldShell
			label={label}
			labelAction={labelAction}
			name={field.name}
			invalid={messages.length > 0}
			disabled={isSubmitting}
			messages={messages}
		>
			<Input
				{...props}
				name={field.name}
				value={field.state.value}
				onValueChange={(value) => field.handleChange(value)}
				onBlur={field.handleBlur}
				disabled={isSubmitting}
			/>
		</FieldShell>
	);
}

export function PasswordField({
	label,
	labelAction,
	...props
}: Omit<TextFieldProps, "type">) {
	const { field, isSubmitting, messages } = useFieldState();

	return (
		<FieldShell
			label={label}
			labelAction={labelAction}
			name={field.name}
			invalid={messages.length > 0}
			disabled={isSubmitting}
			messages={messages}
		>
			<PasswordInput
				{...props}
				name={field.name}
				value={field.state.value}
				onValueChange={(value) => field.handleChange(value)}
				onBlur={field.handleBlur}
				disabled={isSubmitting}
			/>
		</FieldShell>
	);
}
