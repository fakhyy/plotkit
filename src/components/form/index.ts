import { createFormHook } from "@tanstack/react-form";
import { fieldContext, formContext } from "./form-context";
import { SubmitButton } from "./submit-button";
import { PasswordField, TextField } from "./text-field";

export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: { TextField, PasswordField },
	formComponents: { SubmitButton },
});

export { FormAlert } from "./form-alert";
