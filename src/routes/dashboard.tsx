import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/pages/dashboard/DashboardPage";
import { getMyCharts } from "@/lib/charts.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/dashboard")({
	loader: () => getMyCharts(),
	head: () => seo({ title: "My charts", path: "/dashboard", noindex: true }),
	component: RouteComponent,
});

function RouteComponent() {
	return <DashboardPage rows={Route.useLoaderData()} />;
}
