import type { Config } from "./model";
export const themes = {
	Light: {
		background: "#ffffff",
		ink: "#20232e",
		border: "#e4e5e9",
		gridColor: "#e6e7ec",
	},
	Dark: {
		background: "#1d2029",
		ink: "#f8f9ff",
		border: "#404252",
		gridColor: "#404252",
	},
};
export function embedConfig(c: Config, q: Record<string, string>): Config {
	return {
		...c,
		...(q.theme === "Dark"
			? themes.Dark
			: q.theme === "Light"
				? themes.Light
				: {}),
		showTitle: c.showTitle && q.title !== "0",
		legend: c.legend && q.legend !== "0",
		transparent: c.transparent || q.transparent === "1",
	};
}
export function snippet(
	url: string,
	width: string,
	height: number,
	title: string,
) {
	const escapeAttr = (value: string) =>
		value
			.replaceAll("&", "&amp;")
			.replaceAll('"', "&quot;")
			.replaceAll("<", "&lt;")
			.replaceAll(">", "&gt;");
	return `<iframe src="${escapeAttr(url)}" width="${escapeAttr(width)}" height="${height}" style="border:0;max-width:100%" loading="lazy" title="${escapeAttr(title)}" referrerpolicy="strict-origin"></iframe>`;
}
