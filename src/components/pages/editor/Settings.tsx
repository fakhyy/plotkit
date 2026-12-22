import {
	ChartNoAxesCombinedIcon,
	HashIcon,
	ListIcon,
	type LucideIcon,
	MousePointer2Icon,
	PaletteIcon,
	PanelTopIcon,
	Settings2Icon,
	SlidersHorizontalIcon,
	TypeIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import {
	Accordion,
	AccordionItem,
	AccordionPanel,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectItem,
	SelectPopup,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { themes } from "@/lib/embed";
import { type Config, paint, palettes, radial } from "@/lib/model";
import { cn } from "@/lib/utils";
import type { PanelProps } from "./Data";

const row = "w-full flex-row items-center justify-between gap-3";

function Section({
	icon: Icon,
	title,
	children,
}: {
	icon: LucideIcon;
	title: string;
	children: ReactNode;
}) {
	return (
		<AccordionItem value={title} className="border-b">
			<AccordionTrigger className="items-center rounded-none px-4 hover:bg-muted/50">
				<span className="flex items-center gap-2">
					<Icon className="size-4 text-muted-foreground" />
					{title}
				</span>
			</AccordionTrigger>
			<AccordionPanel>
				<div className="flex flex-col gap-4 px-4 pt-1 pb-5">{children}</div>
			</AccordionPanel>
		</AccordionItem>
	);
}

function Color({
	name,
	value,
	set,
}: {
	name: string;
	value: string;
	set: (s: string) => void;
}) {
	return (
		<div className="flex items-center justify-between gap-3">
			<span className="min-w-0 flex-1 truncate font-medium text-sm">
				{name}
			</span>
			<label
				className={cn(
					buttonVariants({ variant: "outline", size: "sm" }),
					"relative font-mono text-xs focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50",
				)}
			>
				<span
					className="size-4 rounded-sm border"
					style={{ background: value }}
				/>
				{value.toUpperCase()}
				<input
					type="color"
					className="absolute inset-0 size-full cursor-pointer opacity-0"
					aria-label={name}
					value={value}
					onChange={(e) => set(e.target.value)}
				/>
			</label>
		</div>
	);
}

function Swatches({ colors }: { colors: readonly string[] }) {
	return (
		<span className="flex items-center gap-1">
			{colors.slice(0, 6).map((v, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: colors may repeat
				<i key={i} className="size-4 rounded-full" style={{ background: v }} />
			))}
		</span>
	);
}

/** All styling options, grouped in collapsible sections. */
export function Settings({ c, patch, className }: PanelProps) {
	const [offset, page] = useState(0);
	const pie = radial(c.type);
	const labels = pie ? c.data.slice(1).map((r) => r[0]) : c.data[0].slice(1);
	const start = offset >= labels.length ? 0 : offset;
	const palette =
		Object.entries(palettes).find(
			([, colors]) => colors.join() === c.colors.join(),
		)?.[0] ?? null;

	/** A control matched to the setting's type: switch, number, text or select. */
	function field(key: keyof Config, name: string, choices?: string[]) {
		const v = c[key];
		const check = typeof v === "boolean";
		const number = typeof v === "number";
		return (
			<Field className={check || number ? row : "w-full"}>
				<FieldLabel>{name}</FieldLabel>
				{choices ? (
					<Select
						value={String(v)}
						onValueChange={(next) => next && patch({ [key]: next })}
					>
						<SelectTrigger>
							<SelectValue />
						</SelectTrigger>
						<SelectPopup>
							{choices.map((a) => (
								<SelectItem key={a} value={a}>
									{a}
								</SelectItem>
							))}
						</SelectPopup>
					</Select>
				) : check ? (
					<Switch
						checked={v}
						onCheckedChange={(checked) => patch({ [key]: checked })}
					/>
				) : (
					<Input
						className={number ? "w-24" : undefined}
						type={number ? "number" : "text"}
						value={String(v)}
						onChange={(e) =>
							patch({ [key]: number ? +e.target.value : e.target.value })
						}
					/>
				)}
			</Field>
		);
	}

	return (
		<aside
			className={cn("min-h-0 min-w-0 overflow-y-auto lg:border-s", className)}
		>
			<h2 className="flex h-14 items-center gap-2 border-b px-4 font-medium">
				<SlidersHorizontalIcon className="size-4" />
				Customize
			</h2>
			<Accordion multiple defaultValue={["General", "Colors"]}>
				<Section title="General" icon={Settings2Icon}>
					{field("title", "Chart title")}
					{field("subtitle", "Subtitle")}
					{field("showTitle", "Show title")}
				</Section>
				<Section title="Colors" icon={PaletteIcon}>
					<Field className="w-full">
						<FieldLabel>Color palette</FieldLabel>
						<Select
							value={palette}
							onValueChange={(name) =>
								name &&
								patch({ colors: [...palettes[name as keyof typeof palettes]] })
							}
						>
							<SelectTrigger>
								<SelectValue>
									{() => <Swatches colors={c.colors} />}
								</SelectValue>
							</SelectTrigger>
							<SelectPopup>
								{Object.entries(palettes).map(([name, colors]) => (
									<SelectItem key={name} value={name}>
										<span className="flex items-center gap-2">
											<Swatches colors={colors} />
											{name}
										</span>
									</SelectItem>
								))}
							</SelectPopup>
						</Select>
					</Field>
					{labels.slice(start, start + 10).map((name, j) => {
						const i = start + j;
						return (
							<Color
								key={i}
								name={name}
								value={paint(c, i)}
								set={(v) =>
									patch({
										colors: Array.from(
											{ length: Math.max(c.colors.length, i + 1) },
											(_, k) => (k === i ? v : paint(c, k)),
										),
									})
								}
							/>
						);
					})}
					{labels.length > 10 && (
						<div className="flex gap-2">
							<Button
								variant="outline"
								size="sm"
								disabled={!start}
								onClick={() => page(start - 10)}
							>
								Previous
							</Button>
							<Button
								variant="outline"
								size="sm"
								disabled={start + 10 >= labels.length}
								onClick={() => page(start + 10)}
							>
								Next colors
							</Button>
						</div>
					)}
				</Section>
				<Section title="Typography" icon={TypeIcon}>
					{field("font", "Font family", [
						"Inter Variable",
						"Arial",
						"Georgia",
						"IBM Plex Mono",
					])}
					{field("fontSize", "Font size")}
					{field("titleSize", "Title size")}
					{field("weight", "Title weight")}
					{field("labelSize", "Label size")}
				</Section>
				{!pie && (
					<Section title="Axes & grid" icon={ChartNoAxesCombinedIcon}>
						{field("showX", "X-axis")}
						{field("showY", "Y-axis")}
						{field("xTitle", "X-axis title")}
						{field("yTitle", "Y-axis title")}
						{field("labels", "Axis labels")}
						{field("grid", "Grid lines")}
						{field("min", "Y minimum (auto if blank)")}
						{field("max", "Y maximum (auto if blank)")}
					</Section>
				)}
				<Section title="Numbers" icon={HashIcon}>
					{field("prefix", "Prefix")}
					{field("suffix", "Suffix")}
					{!pie && field("shortAxis", "Short axis numbers (10K, 2M)")}
					{field("shortValues", "Short values (10K, 2M)")}
					{field("separators", "Thousands separator")}
					{field("decimals", "Decimal places", ["Auto", "0", "1", "2", "3"])}
				</Section>
				<Section title="Legend" icon={ListIcon}>
					{field("legend", "Show legend")}
					{field("position", "Position", ["Top", "Bottom"])}
					{field("align", "Alignment", ["Left", "Center", "Right"])}
					{field("legendSize", "Font size")}
				</Section>
				<Section title="Tooltip" icon={MousePointer2Icon}>
					{field("tooltip", "Show tooltip")}
					{field("trigger", "Interaction", ["Hover", "Click"])}
				</Section>
				<Section title="Appearance" icon={PanelTopIcon}>
					<div className="flex gap-2">
						{Object.entries(themes).map(([n, v]) => (
							<Button
								variant="outline"
								size="sm"
								className="flex-1"
								key={n}
								onClick={() => patch({ ...v, transparent: false })}
							>
								{n}
							</Button>
						))}
					</div>
					{field("transparent", "Transparent background")}
					{(["background", "ink", "gridColor", "border"] as const).map(
						(k, i) => (
							<Color
								key={k}
								name={["Background", "Text", "Grid", "Border"][i]}
								value={c[k]}
								set={(v) => patch({ [k]: v })}
							/>
						),
					)}
					{field("radius", "Border radius")}
					{field("padding", "Padding")}
					{field("animate", "Animation")}
					{field("valueLabels", "Show values")}
					{c.type === "Bar"
						? field("barRadius", "Bar radius")
						: !pie && field("smooth", "Smooth lines")}
				</Section>
				<Section title="Size & details" icon={Settings2Icon}>
					{field("width", "Width (px)")}
					{field("height", "Height (px)")}
					<div className="flex gap-2">
						{(
							[
								["16:9", 16 / 9],
								["4:3", 4 / 3],
								["1:1", 1],
							] as const
						).map(([label, ratio]) => (
							<Button
								key={label}
								variant="outline"
								size="sm"
								className="flex-1"
								onClick={() =>
									patch({
										height: Math.max(
											200,
											Math.min(1600, Math.round(c.width / ratio)),
										),
									})
								}
							>
								{label}
							</Button>
						))}
					</div>
					<Field className="w-full">
						<FieldLabel>Public description</FieldLabel>
						<Textarea
							value={c.description}
							onChange={(e) => patch({ description: e.target.value })}
						/>
					</Field>
				</Section>
			</Accordion>
		</aside>
	);
}
