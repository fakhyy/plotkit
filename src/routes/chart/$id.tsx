import { createFileRoute } from "@tanstack/react-router";
import { ChartPage } from "@/components/pages/chart/ChartPage";
import { ChartUnavailable } from "@/components/pages/chart/ChartUnavailable";
import { getPublicChart } from "@/lib/charts.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/chart/$id")({
	loader: ({ params }) => getPublicChart({ data: { id: params.id } }),
	head: ({ loaderData: c, params }) => {
		if (!c) {
			return seo({ title: "Chart unavailable", noindex: true });
		}
		const text = (c.description || c.subtitle).replace(/\s+/g, " ").trim();
		const description =
			(text.length > 160 ? `${text.slice(0, 159).trimEnd()}…` : text) ||
			`${c.title}: an interactive ${c.type.toLowerCase()} chart made with Plotkit.`;
		const tags = seo({
			title: c.title,
			description,
			path: `/chart/${params.id}`,
		});
		return {
			...tags,
			meta: [...tags.meta, { property: "og:type", content: "article" }],
		};
	},
	notFoundComponent: ChartUnavailable,
	component: RouteComponent,
});

function RouteComponent() {
	const { id } = Route.useParams();
	return <ChartPage id={id} c={Route.useLoaderData()} />;
}
