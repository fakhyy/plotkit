type Query = string | string[] | undefined;
/** Accepts only paths on this site, so a link cannot redirect elsewhere. */
export function safeNext(value: Query, fallback = "/dashboard") {
	const base = "http://site.invalid";
	if (typeof value !== "string" || !URL.canParse(value, base)) return fallback;
	const url = new URL(value, base),
		path = url.pathname + url.search;
	return url.origin === base && !path.startsWith("//") ? path : fallback;
}
export const withNext = (path: string, next: string) =>
	`${path}?next=${encodeURIComponent(next)}`;
