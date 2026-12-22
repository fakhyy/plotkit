import { svg } from "./export";
import type { Config } from "./model";

/**
 * ECharts numbers its ids and classes with global counters (`zr3-cls-7`), so
 * the server and the browser would draw different markup and break
 * hydration. Each preview is a separate image, so renumber them from zero.
 */
function stableIds(svg: string) {
	const ids = new Map<string, string>();
	return svg.replace(/zr\d+-[a-z-]*\d+/g, (id) => {
		let stable = ids.get(id);
		if (!stable) {
			stable = `p${ids.size}`;
			ids.set(id, stable);
		}
		return stable;
	});
}

/**
 * Draws only the shapes: the image renderer has no fonts for SVG text.
 * Works on the server and in the browser (no Node `Buffer`).
 */
export function shapes(
	c: Config,
	width: number,
	height: number,
	className?: string,
) {
	const drawing = stableIds(
		svg(
			{
				...c,
				width,
				height,
				padding: 0,
				radius: 0,
				transparent: true,
				border: "#ffffff",
				background: "#ffffff",
				gridColor: "#e5e5e5",
				showTitle: false,
				labels: false,
				legend: false,
				valueLabels: false,
				xTitle: "",
				yTitle: "",
			},
			() => 0,
		),
	);
	return (
		<img
			alt=""
			className={className}
			width={width}
			height={height}
			src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(drawing)}`}
		/>
	);
}
