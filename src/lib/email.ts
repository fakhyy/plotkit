import { Resend } from "resend";
import { env } from "@/lib/env";

/**
 * Server-only email helpers backed by Resend.
 *
 * Email is optional: when `RESEND_API_KEY` is not set, `isEmailEnabled()`
 * returns false and flows that need email (password reset) are turned off.
 */

// The Resend constructor throws without an API key, so create it lazily.
let client: Resend | null = null;

function getClient(): Resend {
	if (!env.RESEND_API_KEY) {
		throw new Error("Email is disabled: RESEND_API_KEY is not set.");
	}
	client ??= new Resend(env.RESEND_API_KEY);
	return client;
}

export function isEmailEnabled(): boolean {
	return Boolean(env.RESEND_API_KEY);
}

export type SendEmailOptions = {
	to: string | string[];
	subject: string;
	html: string;
	/** Plain-text fallback for clients that don't render HTML. */
	text?: string;
	replyTo?: string | string[];
};

/** Sends an email and returns the Resend message id. Throws on failure. */
export async function sendEmail({
	to,
	subject,
	html,
	text,
	replyTo,
}: SendEmailOptions): Promise<string> {
	const { data, error } = await getClient().emails.send({
		from: env.EMAIL_FROM,
		to,
		subject,
		html,
		text,
		replyTo,
	});

	if (error) {
		throw new Error(`Failed to send email "${subject}": ${error.message}`);
	}

	return data.id;
}

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

export function sendResetPasswordEmail({
	to,
	name,
	url,
}: {
	to: string;
	name: string;
	url: string;
}): Promise<string> {
	const safeName = escapeHtml(name);
	const safeUrl = escapeHtml(url);

	return sendEmail({
		to,
		subject: "Reset your Plotkit password",
		text: [
			`Hi ${name},`,
			"",
			"We received a request to reset your Plotkit password. Open the link below to choose a new one:",
			url,
			"",
			"If you didn't request this, you can safely ignore this email.",
		].join("\n"),
		html: `
<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#171717">
  <h1 style="font-size:20px;margin:0 0 16px">Reset your password</h1>
  <p style="margin:0 0 16px;line-height:1.5">Hi ${safeName},</p>
  <p style="margin:0 0 24px;line-height:1.5">We received a request to reset your Plotkit password. Click the button below to choose a new one.</p>
  <a href="${safeUrl}" style="display:inline-block;background:#171717;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:500">Reset password</a>
  <p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#737373">If the button doesn't work, paste this link into your browser:<br><a href="${safeUrl}" style="color:#737373;word-break:break-all">${safeUrl}</a></p>
  <p style="margin:16px 0 0;font-size:13px;color:#737373">If you didn't request this, you can safely ignore this email.</p>
</div>`.trim(),
	});
}
