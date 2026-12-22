import { createServerFn } from "@tanstack/react-start";
import { isEmailEnabled } from "./email";

/** Tells the client whether email features (e.g. password reset) are available. */
export const getEmailEnabled = createServerFn({ method: "GET" }).handler(() =>
	isEmailEnabled(),
);
