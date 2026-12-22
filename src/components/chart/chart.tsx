import { ClientOnly } from "@tanstack/react-router";
import { TriangleAlertIcon } from "lucide-react";
import { lazy, Suspense, useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { type Config, schema } from "@/lib/model";

// ECharts needs the DOM, so the plot only renders in the browser.
const Plot = lazy(() => import("./plot"));

/** A chart with its title frame, as shown in the editor, pages and embeds. */
export function Chart({
	config,
	embed = false,
}: {
	config: Config;
	embed?: boolean;
}) {
	const result = useMemo(() => schema.safeParse(config), [config]);
	if (!result.success) {
		return (
			<Alert variant="error">
				<TriangleAlertIcon />
				<AlertTitle>Chart cannot be displayed</AlertTitle>
				<AlertDescription>{result.error.issues[0].message}</AlertDescription>
			</Alert>
		);
	}
	const c = result.data;
	const placeholder = <div style={{ flex: 1, minHeight: 0 }} />;
	return (
		<figure
			aria-label={c.title}
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100%",
				width: "100%",
				overflow: "hidden",
				border: embed ? "none" : `1px solid ${c.border}`,
				borderRadius: embed ? 0 : c.radius,
				color: c.ink,
				background: c.transparent ? "transparent" : c.background,
				padding: `min(${c.padding}px, 5%)`,
				fontFamily: c.font,
				fontSize: c.fontSize,
			}}
		>
			{c.showTitle && (
				<div style={{ marginBottom: 16, maxHeight: "35%", overflow: "auto" }}>
					<div
						style={{
							fontSize: c.titleSize,
							fontWeight: c.weight,
							letterSpacing: "-.035em",
							overflowWrap: "anywhere",
						}}
					>
						{c.title}
					</div>
					{c.subtitle && (
						<div style={{ opacity: 0.63, marginTop: 3 }}>{c.subtitle}</div>
					)}
				</div>
			)}
			<ClientOnly fallback={placeholder}>
				<Suspense fallback={placeholder}>
					<Plot c={c} />
				</Suspense>
			</ClientOnly>
		</figure>
	);
}
