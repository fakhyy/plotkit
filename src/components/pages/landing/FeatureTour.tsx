import {
	CheckIcon,
	CodeXmlIcon,
	DownloadIcon,
	FileSpreadsheetIcon,
	ImageIcon,
	PaletteIcon,
	PenToolIcon,
	UploadIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { snippet } from "@/lib/embed";
import { palettes } from "@/lib/model";
import { site } from "@/lib/seo";
import { cn } from "@/lib/utils";

/** A window-like frame for the illustrations. */
export function Frame({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<div className="overflow-hidden rounded-xl border bg-background shadow-lg/5">
			<div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
				<span className="flex gap-1.5" aria-hidden>
					<i className="size-2.5 rounded-full bg-border" />
					<i className="size-2.5 rounded-full bg-border" />
					<i className="size-2.5 rounded-full bg-border" />
				</span>
				<span className="ms-2 text-muted-foreground text-xs">{title}</span>
			</div>
			{children}
		</div>
	);
}

const rows = [
	["Month", "Revenue", "Costs"],
	["Jan", "42,100", "30,250"],
	["Feb", "47,800", "31,900"],
	["Mar", "51,350", "33,400"],
	["Apr", "58,920", "35,100"],
];

function ImportVisual() {
	return (
		<Frame title="sales-q1.csv">
			<table className="w-full text-sm">
				<tbody>
					{rows.map((row, i) => (
						<tr
							key={row[0]}
							className={cn(
								"border-b last:border-0",
								!i && "bg-muted/40 font-medium",
							)}
						>
							{row.map((cell, j) => (
								<td
									key={cell}
									className={cn(
										"border-e px-4 py-2.5 last:border-e-0",
										i > 0 && j > 0 && "text-right font-mono tabular-nums",
									)}
								>
									{cell}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
			<p className="flex items-center gap-2 border-t bg-success/8 px-4 py-2.5 text-success-foreground text-xs">
				<CheckIcon className="size-3.5" /> 4 rows and 2 series imported
			</p>
		</Frame>
	);
}

function CustomizeVisual() {
	return (
		<Frame title="Customize">
			<div className="flex flex-col gap-4 p-5">
				{Object.entries(palettes).map(([name, colors], i) => (
					<div
						key={name}
						className={cn(
							"flex items-center justify-between gap-4 rounded-lg border px-4 py-3",
							!i && "border-brand/60 bg-brand/4",
						)}
					>
						<span className="font-medium text-sm">{name}</span>
						<span className="flex gap-1.5">
							{colors.map((c) => (
								<i
									key={c}
									className="size-5 rounded-full"
									style={{ background: c }}
								/>
							))}
						</span>
					</div>
				))}
			</div>
		</Frame>
	);
}

const formats = [
	{ icon: ImageIcon, name: "PNG", note: "2× resolution" },
	{ icon: ImageIcon, name: "JPEG", note: "2× resolution" },
	{ icon: PenToolIcon, name: "SVG", note: "Crisp at any size" },
	{ icon: FileSpreadsheetIcon, name: "CSV", note: "Opens in Excel" },
];

function ExportVisual() {
	return (
		<Frame title="Export">
			<div className="grid grid-cols-2 gap-3 p-5">
				{formats.map(({ icon: Icon, name, note }) => (
					<div key={name} className="flex flex-col gap-3 rounded-lg border p-4">
						<span className="flex size-9 items-center justify-center rounded-md bg-muted">
							<Icon className="size-4.5" />
						</span>
						<div>
							<p className="font-medium">{name}</p>
							<p className="text-muted-foreground text-xs">{note}</p>
						</div>
					</div>
				))}
			</div>
		</Frame>
	);
}

function EmbedVisual() {
	const code = snippet(
		`${site.url}/embed/your-chart`,
		"100%",
		420,
		"Cups sold per day",
	);
	return (
		<Frame title="index.html">
			<pre className="whitespace-pre-wrap break-all p-5 font-mono text-xs/relaxed sm:text-sm/relaxed">
				<span className="text-muted-foreground">
					{"<!-- Paste anywhere -->\n"}
				</span>
				{code}
			</pre>
		</Frame>
	);
}

const steps = [
	{
		value: "import",
		icon: UploadIcon,
		label: "Import",
		title: "Bring data from anywhere",
		text: "Drop in a CSV or TSV, paste a range straight from Excel or Google Sheets, or type into the built-in data editor.",
		points: [
			"Files up to 400 KB",
			"Up to 1,000 rows and 10 series",
			"Problems pointed out by row and column",
		],
		visual: <ImportVisual />,
	},
	{
		value: "customize",
		icon: PaletteIcon,
		label: "Customize",
		title: "Make it match your brand",
		text: "Every part of the chart is adjustable, and every change can be undone. Preview it at desktop, tablet and phone widths.",
		points: [
			"Four palettes or any custom color",
			"Fonts, axes, legend, tooltips and number formats",
			"Light, dark or transparent backgrounds",
		],
		visual: <CustomizeVisual />,
	},
	{
		value: "export",
		icon: DownloadIcon,
		label: "Export",
		title: "Download in the format you need",
		text: "Get a sharp image for a slide deck or report, a vector for print, or the cleaned-up data as a spreadsheet.",
		points: [
			"PNG and JPEG at twice the chart size",
			"SVG for print and design tools",
			"Copy the image straight to your clipboard",
		],
		visual: <ExportVisual />,
	},
	{
		value: "embed",
		icon: CodeXmlIcon,
		label: "Embed",
		title: "Publish a live, interactive chart",
		text: "Publishing gives you a public page and one line of HTML. Edits you save show up everywhere the chart is embedded.",
		points: [
			"Interactive tooltips on every embed",
			"Theme, title and legend options per embed",
			"Unpublish at any time to turn links off",
		],
		visual: <EmbedVisual />,
	},
];

export function FeatureTour() {
	return (
		<Tabs defaultValue="import" className="gap-10">
			<TabsList className="mx-auto max-w-full overflow-x-auto">
				{steps.map(({ value, icon: Icon, label }) => (
					<TabsTab key={value} value={value}>
						<Icon />
						{label}
					</TabsTab>
				))}
			</TabsList>
			{steps.map(({ value, title, text, points, visual }) => (
				<TabsPanel
					key={value}
					value={value}
					className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
				>
					<div>
						<h3 className="text-balance font-semibold text-2xl tracking-tight">
							{title}
						</h3>
						<p className="mt-3 text-pretty text-muted-foreground">{text}</p>
						<ul className="mt-6 flex flex-col gap-3">
							{points.map((point) => (
								<li key={point} className="flex items-start gap-3 text-sm">
									<span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/12 text-brand">
										<CheckIcon className="size-3" />
									</span>
									{point}
								</li>
							))}
						</ul>
					</div>
					{visual}
				</TabsPanel>
			))}
		</Tabs>
	);
}
