/**
 * Normalises TanStack Form errors (strings or Standard Schema issues) into
 * a list of unique messages.
 */
export function getErrorMessages(errors: unknown[]): string[] {
	const messages = errors
		.map((error) => {
			if (typeof error === "string") return error;
			if (error && typeof error === "object" && "message" in error) {
				return String(error.message);
			}
			return null;
		})
		.filter((message): message is string => Boolean(message));

	return [...new Set(messages)];
}
