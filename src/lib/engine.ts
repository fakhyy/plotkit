import { type Config, type Kind, paint, radial } from "./model";

const adapters: Record<Kind, (c: Config) => object> = {
	Bar: (c: Config) => ({
		type: "bar",
		barGap: "16%",
		barCategoryGap: "28%",
		barMaxWidth: 50,
		itemStyle: { borderRadius: [c.barRadius, c.barRadius, 0, 0] },
	}),
	Line: (c: Config) => ({
		type: "line",
		smooth: c.smooth,
		lineStyle: { width: 3 },
		symbolSize: 7,
	}),
	Area: (c: Config) => ({ ...adapters.Line(c), areaStyle: { opacity: 0.23 } }),
	Pie: () => ({ type: "pie", radius: ["0%", "70%"] }),
	Donut: () => ({ type: "pie", radius: ["40%", "70%"] }),
};
/** Formats a number with the chart's prefix, suffix and number settings. */
export function formatter(c: Config, short: boolean) {
	const auto = c.decimals === "Auto",
		digits = auto ? (short ? 2 : 6) : +c.decimals;
	const number = new Intl.NumberFormat("en-US", {
		notation: short ? "compact" : "standard",
		useGrouping: c.separators,
		minimumFractionDigits: auto ? 0 : digits,
		maximumFractionDigits: digits,
	});
	return (v: number | string) => c.prefix + number.format(Number(v)) + c.suffix;
}
export function options(c: Config) {
	const [heads, ...rows] = c.data,
		pie = radial(c.type),
		top = c.position === "Top",
		space = c.legend ? c.legendSize + 24 : 0;
	const format = formatter(c, c.shortValues),
		tick = formatter(c, c.shortAxis);
	const axisLabel = {
		show: c.labels,
		color: c.ink,
		opacity: 0.72,
		fontSize: c.labelSize,
		margin: 14,
		hideOverlap: true,
	};
	const base = {
		axisLabel,
		axisLine: { show: false },
		axisTick: { show: false },
		nameLocation: "middle",
		nameTextStyle: { color: c.ink },
	};
	const series = heads.slice(1).map((name, i) => {
		const n = heads.length - 1;
		const leg = top ? space : 0;
		return {
			...adapters[c.type](c),
			name,
			...(pie
				? {
						radius: [
							`${((i + (c.type === "Pie" ? 0 : 0.7)) * 74) / (n + (c.type === "Pie" ? 0 : 0.7))}%`,
							`${((i + (c.type === "Pie" ? 1 : 1.7)) * 74) / (n + (c.type === "Pie" ? 0 : 0.7))}%`,
						],
						top: leg,
						bottom: space - leg,
						itemStyle: { borderColor: c.background, borderWidth: 2 },
					}
				: {}),
			label: {
				show: c.valueLabels,
				position: pie ? "inside" : "top",
				formatter: ({ value }: { value: number }) => format(value),
			},
			data: rows.map((r) =>
				pie ? { name: r[0], value: +r[i + 1] } : +r[i + 1],
			),
		};
	});
	return {
		animation: c.animate,
		animationDuration: 350,
		animationDurationUpdate: 180,
		color: Array.from({ length: pie ? rows.length : heads.length }, (_, i) =>
			paint(c, i),
		),
		textStyle: { fontFamily: c.font, fontSize: c.fontSize, color: c.ink },
		legend: {
			show: c.legend,
			type: "scroll",
			left: c.align.toLowerCase(),
			[top ? "top" : "bottom"]: 0,
			icon: "circle",
			itemWidth: 10,
			itemHeight: 10,
			itemGap: 24,
			textStyle: { fontSize: c.legendSize, color: c.ink },
		},
		tooltip: {
			show: c.tooltip,
			confine: true,
			renderMode: "richText",
			trigger: pie ? "item" : "axis",
			triggerOn: c.trigger === "Hover" ? "mousemove|click" : "click",
			valueFormatter: format,
			axisPointer: { type: c.type === "Bar" ? "shadow" : "line" },
		},
		...(!pie
			? {
					grid: {
						left: c.yTitle ? 34 : 2,
						right: 6,
						top: 16 + (top ? space : 0),
						bottom: 10 + (top ? 0 : space) + (c.xTitle ? 30 : 0),
						outerBoundsMode: "same",
						outerBoundsContain: "axisLabel",
					},
					xAxis: {
						...base,
						type: "category",
						name: c.xTitle,
						nameGap: 38,
						show: c.showX,
						data: rows.map((r) => r[0]),
					},
					yAxis: {
						...base,
						type: "value",
						name: c.yTitle,
						nameGap: 64,
						show: c.showY,
						min: c.min ? +c.min : undefined,
						max: c.max ? +c.max : undefined,
						splitNumber: 4,
						axisLabel: {
							...axisLabel,
							formatter: tick,
						},
						splitLine: {
							show: c.grid,
							lineStyle: { color: c.gridColor, type: "dashed" },
						},
					},
				}
			: {}),
		series,
	};
}
