import { z } from "zod";

export const kinds = ["Bar", "Line", "Area", "Pie", "Donut"] as const;

export type Kind = (typeof kinds)[number];

export const palettes = {
	Studio: ["#ff704e", "#8275ec", "#35bca4", "#ffbf50", "#579af8", "#ef78ad"],
	Ocean: ["#186cc9", "#31bfc5", "#82dcde", "#32569d", "#57a6ff", "#336e88"],
	Meadow: ["#29946a", "#91c448", "#f5cc58", "#ed934e", "#d56d81", "#7074ba"],
	Ink: ["#242735", "#646979", "#9ba2b5", "#485572", "#839db4", "#c3c9ce"],
};

const color = z
	.string()
	.regex(/^#[\da-f]{6}$/i, "Choose a six-digit hex color");

const size = (a = 8, b = 40) => z.number().int().min(a).max(b);

const text = z.string().trim().max(100);

const required = text.min(
	1,
	"Enter a title and all column and category labels",
);

const numeric = z
	.string()
	.trim()
	.max(20)
	.regex(/^[+-]?(?:\d+\.?\d*|\.\d+)$/, "Enter a number in each value cell")
	.refine((v) => Math.abs(+v) <= 1e12, "Value too large");

export const table = z
	.array(z.array(z.string().max(100)).min(2).max(11))
	.min(2)
	.max(1001)
	.superRefine((rows, ctx) => {
		const issue = (message: string) =>
			ctx.addIssue({ code: "custom", message });
		if (!rows[0]) return;
		if (JSON.stringify(rows).length > 400000)
			return issue("Reduce the data size to 400,000 characters or fewer");
		if (new Set(rows[0]).size !== rows[0].length)
			issue("Use unique column names");
		for (const [i, row] of rows.entries()) {
			if (row.length !== rows[0].length)
				return issue(`Row ${i + 1} has the wrong number of cells`);
			for (const [j, v] of row.entries()) {
				const r = (i && j ? numeric : required).safeParse(v);
				if (!r.success)
					return issue(
						`Row ${i + 1}, column ${j + 1}: ${r.error.issues[0].message}`,
					);
			}
		}
	});

const bound = z.union([z.literal(""), numeric]);

const common = z.object({
	title: required,
	subtitle: text,
	description: z.string().max(1500),
	data: table,
	colors: z.array(color).min(1).max(1000),
	background: color,
	ink: color,
	gridColor: color,
	border: color,
	transparent: z.boolean(),
	radius: size(0, 50),
	padding: size(0, 60),
	width: size(300, 2400),
	height: size(200, 1600),
	font: z.enum(["Inter Variable", "Arial", "Georgia", "IBM Plex Mono"]),
	fontSize: size(),
	titleSize: size(10, 60),
	weight: size(300, 900),
	labelSize: size(),
	showX: z.boolean(),
	showY: z.boolean(),
	labels: z.boolean(),
	grid: z.boolean(),
	xTitle: text,
	yTitle: text,
	min: bound,
	max: bound,
	legend: z.boolean(),
	position: z.enum(["Top", "Bottom"]),
	align: z.enum(["Left", "Center", "Right"]),
	legendSize: size(),
	tooltip: z.boolean(),
	trigger: z.enum(["Hover", "Click"]),
	prefix: z.string().max(10),
	suffix: z.string().max(10),
	animate: z.boolean(),
	showTitle: z.boolean(),
	valueLabels: z.boolean(),
	smooth: z.boolean(),
	barRadius: size(0, 20),
	// Defaults keep charts saved before these options looking the same.
	shortAxis: z.boolean().default(true),
	shortValues: z.boolean().default(false),
	separators: z.boolean().default(true),
	decimals: z.enum(["Auto", "0", "1", "2", "3"]).default("Auto"),
});

const variant = <T extends Kind>(type: T) =>
	common.extend({ type: z.literal(type) });

export const schema = z
	.discriminatedUnion("type", [
		variant("Bar"),
		variant("Line"),
		variant("Area"),
		variant("Pie"),
		variant("Donut"),
	])
	.refine(
		(c) => !c.min || !c.max || +c.min < +c.max,
		"Minimum must be below maximum",
	)
	.refine(
		(c) =>
			!radial(c.type) ||
			c.data.slice(1).every((row) => row.slice(1).every((v) => +v >= 0)),
		"Pie and donut values cannot be negative",
	);

export type Config = z.infer<typeof schema>;

export const radial = (k: Kind) => k === "Pie" || k === "Donut";

export const paint = (c: Config, i: number) => c.colors[i % c.colors.length];

export function sample(type: Kind = "Bar"): Config {
	return {
		type,
		title: "Monthly Revenue",
		subtitle: "Revenue vs. expenses in 2025",
		description: "",
		data: [
			["Month", "Revenue", "Expenses"],
			["Jan", "32000", "18000"],
			["Feb", "45000", "26000"],
			["Mar", "38000", "22000"],
			["Apr", "56000", "34000"],
			["May", "48000", "29000"],
			["Jun", "64000", "42000"],
			["Jul", "58000", "36000"],
			["Aug", "74000", "48000"],
		],
		colors: [...palettes.Studio],
		background: "#ffffff",
		ink: "#20232e",
		border: "#e4e5e9",
		gridColor: "#e6e7ec",
		transparent: false,
		radius: 14,
		padding: 28,
		width: 800,
		height: 520,
		font: "Inter Variable",
		fontSize: 14,
		titleSize: 22,
		weight: 650,
		labelSize: 12,
		showX: true,
		showY: true,
		labels: true,
		grid: true,
		xTitle: "",
		yTitle: "",
		min: "",
		max: "",
		legend: true,
		position: "Bottom",
		align: "Center",
		legendSize: 13,
		tooltip: true,
		trigger: "Hover",
		prefix: "$",
		suffix: "",
		animate: true,
		showTitle: true,
		valueLabels: false,
		smooth: true,
		barRadius: 4,
		shortAxis: true,
		shortValues: false,
		separators: true,
		decimals: "Auto",
	};
}
