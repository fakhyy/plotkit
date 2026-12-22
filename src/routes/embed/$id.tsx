import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ChartUnavailable } from "@/components/pages/chart/ChartUnavailable";
import { EmbedPage } from "@/components/pages/chart/EmbedPage";
import { getPublicChart } from "@/lib/charts.functions";
import { embedConfig } from "@/lib/embed";
import { seo } from "@/lib/seo";

// Embed options from the share dialog: ?theme=Dark&title=0&legend=0&transparent=1
const searchSchema = z.object({
	theme: z.string().optional(),
	title: z.coerce.string().optional(),
	legend: z.coerce.string().optional(),
	transparent: z.coerce.string().optional(),
});

export const Route = createFileRoute("/embed/$id")({
	validateSearch: searchSchema,
	loader: ({ params }) => getPublicChart({ data: { id: params.id } }),
	// The chart page is the version to index; embeds would be duplicates.
	head: () => {
		const tags = seo({ noindex: true });
		return {
			...tags,
			meta: [...tags.meta, { name: "color-scheme", content: "normal" }],
		};
	},
	notFoundComponent: ChartUnavailable,
	component: RouteComponent,
});

function RouteComponent() {
	const c = Route.useLoaderData();
	const search = Route.useSearch();
	const query = Object.fromEntries(
		Object.entries(search).filter(
			(entry): entry is [string, string] => entry[1] !== undefined,
		),
	);
	return <EmbedPage c={embedConfig(c, query)} />;
}
