import { SVGRenderer } from "echarts/renderers";
import Papa from "papaparse";
import { init, register } from "./echarts";
import { options } from "./engine";
import type { Config } from "./model";

register([SVGRenderer]);
export type Format = "png" | "jpeg" | "svg" | "csv";
type Measure = (text: string, font: string, spacing: number) => number;
type Line = {
	text: string;
	y: number;
	size: number;
	weight: number;
	spacing: number;
	opacity: number;
};
const leading = 1.43,
	scale = 2;
const stack = (c: Config) =>
	({
		"Inter Variable": "Inter Variable, Inter, sans-serif",
		Arial: "Arial, sans-serif",
		Georgia: "Georgia, serif",
		"IBM Plex Mono": "IBM Plex Mono, monospace",
	})[c.font];
const fontOf = (c: Config, line: Pick<Line, "size" | "weight">) =>
	`${line.weight} ${line.size}px ${stack(c)}`;
export const filename = (title: string, format: Format) =>
	(title
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, "-")
		.replace(/^-|-$/g, "") || "chart") +
	"." +
	(format === "jpeg" ? "jpg" : format);
export const csv = (c: Config) => Papa.unparse(c.data);
function wrap(text: string, width: number, measure: (s: string) => number) {
	const lines: string[] = [];
	let line = "";
	for (const word of text.split(/\s+/)) {
		const joined = line ? `${line} ${word}` : word;
		if (measure(joined) <= width) {
			line = joined;
			continue;
		}
		if (line) lines.push(line);
		line = "";
		// A single word wider than the chart breaks anywhere, as it does on screen.
		for (const char of word) {
			if (line && measure(line + char) > width) {
				lines.push(line);
				line = "";
			}
			line += char;
		}
	}
	return line ? [...lines, line] : lines;
}
/** Mirrors the HTML around the plot in components/chart.tsx. */
export function layout(c: Config, measure: Measure) {
	const inset = 1 + Math.min(c.padding, c.width * 0.05),
		width = c.width - inset * 2,
		inner = c.height - inset * 2,
		lines: Line[] = [];
	let used = 0;
	function add(text: string, style: Omit<Line, "text" | "y">) {
		const font = fontOf(c, style),
			height = style.size * leading,
			fits = (s: string) => measure(s, font, style.spacing) <= width,
			first = lines.length;
		for (const part of wrap(text, width, (s) =>
			measure(s, font, style.spacing),
		)) {
			if (lines.length && used + height > inner * 0.35) {
				// On screen a long title scrolls; a file has to show it was cut.
				if (lines.length > first) {
					const end = lines[lines.length - 1];
					while (end.text && !fits(`${end.text}…`))
						end.text = end.text.slice(0, -1).trimEnd();
					end.text += "…";
				}
				return;
			}
			// Center the text in its line box; 0.364em is the baseline offset.
			const y = inset + used + height / 2 + style.size * 0.364;
			lines.push({ ...style, text: part, y });
			used += height;
		}
	}
	if (c.showTitle) {
		add(c.title, {
			size: c.titleSize,
			weight: c.weight,
			spacing: c.titleSize * -0.035,
			opacity: 1,
		});
		if (c.subtitle) {
			used += 3;
			add(c.subtitle, {
				size: c.fontSize,
				weight: 400,
				spacing: 0,
				opacity: 0.63,
			});
		}
		used += 16;
	}
	return {
		lines,
		plot: {
			x: inset,
			y: inset + used,
			width,
			height: Math.max(1, inner - used),
		},
	};
}
const still = (c: Config) => {
	const o = options(c);
	return {
		...o,
		animation: false,
		textStyle: { ...o.textStyle, fontFamily: stack(c) },
	};
};
const escapeXml = (s: string) =>
	s
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
export function svg(c: Config, measure: Measure) {
	const { lines, plot } = layout(c, measure);
	const chart = init(null, null, {
		renderer: "svg",
		ssr: true,
		width: plot.width,
		height: plot.height,
	});
	try {
		chart.setOption(still(c));
		const drawing = chart
			.renderToSVGString()
			.replace("<svg ", `<svg x="${plot.x}" y="${plot.y}" `);
		const text = lines
			.map(
				(l) =>
					`<text x="${plot.x}" y="${l.y}" fill="${c.ink}" fill-opacity="${l.opacity}" font-family="${stack(c)}" font-size="${l.size}" font-weight="${l.weight}" letter-spacing="${l.spacing}">${escapeXml(l.text)}</text>`,
			)
			.join("");
		return `<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="0 0 ${c.width} ${c.height}" role="img"><title>${escapeXml(c.title)}</title><rect x="0.5" y="0.5" width="${c.width - 1}" height="${c.height - 1}" rx="${c.radius}" fill="${c.transparent ? "none" : c.background}" stroke="${c.border}"/>${text}${drawing}</svg>`;
	} finally {
		chart.dispose();
	}
}
function pen() {
	const canvas = document.createElement("canvas"),
		ctx = canvas.getContext("2d");
	if (!ctx) throw Error("Canvas is not available");
	return { canvas, ctx };
}
function browserMeasure(): Measure {
	const { ctx } = pen();
	return (text, font, spacing) => {
		ctx.font = font;
		return ctx.measureText(text).width + spacing * [...text].length;
	};
}
async function raster(c: Config, format: "png" | "jpeg") {
	const { lines, plot } = layout(c, browserMeasure()),
		{ canvas, ctx } = pen();
	canvas.width = c.width * scale;
	canvas.height = c.height * scale;
	ctx.scale(scale, scale);
	if (format === "jpeg") {
		// JPEG has no transparency, which would otherwise turn black.
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, c.width, c.height);
	}
	ctx.beginPath();
	ctx.roundRect(0.5, 0.5, c.width - 1, c.height - 1, c.radius);
	if (!c.transparent) {
		ctx.fillStyle = c.background;
		ctx.fill();
	}
	ctx.strokeStyle = c.border;
	ctx.stroke();
	ctx.fillStyle = c.ink;
	for (const l of lines) {
		ctx.globalAlpha = l.opacity;
		ctx.font = fontOf(c, l);
		if ("letterSpacing" in ctx) ctx.letterSpacing = `${l.spacing}px`;
		ctx.fillText(l.text, plot.x, l.y);
	}
	ctx.globalAlpha = 1;
	const chart = init(document.createElement("div"), null, {
		renderer: "canvas",
		width: plot.width,
		height: plot.height,
		devicePixelRatio: scale,
	});
	try {
		chart.setOption(still(c));
		ctx.drawImage(
			chart.renderToCanvas({ pixelRatio: scale }),
			plot.x,
			plot.y,
			plot.width,
			plot.height,
		);
	} finally {
		chart.dispose();
	}
	return new Promise<Blob>((resolve, reject) =>
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(Error("Image is too large"))),
			`image/${format}`,
			0.95,
		),
	);
}
export async function render(c: Config, format: Format) {
	if (format === "csv")
		// The byte order mark makes Excel read the file as UTF-8.
		return new Blob([`\uFEFF${csv(c)}`], { type: "text/csv;charset=utf-8" });
	// Canvas text silently falls back if a web font has not been used yet.
	await Promise.all(
		[400, c.weight].map((weight) =>
			document.fonts.load(`${weight} 16px "${c.font}"`, c.title + c.subtitle),
		),
	);
	return format === "svg"
		? new Blob([svg(c, browserMeasure())], { type: "image/svg+xml" })
		: raster(c, format);
}
