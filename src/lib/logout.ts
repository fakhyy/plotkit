import { toastManager } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

/** Signs out, then does a full page load so every view drops the session. */
export async function logout() {
	const { error } = await authClient.signOut();
	if (error) toastManager.add({ type: "error", title: "Sign out failed" });
	else window.location.assign("/");
}
