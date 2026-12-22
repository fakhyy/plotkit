import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "./auth";

/** The signed-in user for the current request, if any. Server only. */
export async function currentUser() {
	const session = await auth.api.getSession({ headers: getRequestHeaders() });
	return session?.user;
}

/** Throws unless someone is signed in; returns their user id. */
export async function requireUserId() {
	const user = await currentUser();
	if (!user) throw new Error("Sign in required");
	return user.id;
}
