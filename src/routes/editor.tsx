import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Editor } from "@/components/pages/editor/Editor";
import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { getEditorData } from "@/lib/charts.functions";
import { seo } from "@/lib/seo";

const searchSchema = z.object({
	id: z.string().optional(),
	// Accepts ?preview=1 from older links as well as ?preview=true.
	preview: z
		.unknown()
		.optional()
		.transform((v) => (v && v !== "0" ? true : undefined)),
});

export const Route = createFileRoute("/editor")({
	validateSearch: searchSchema,
	loaderDeps: ({ search }) => ({ id: search.id, preview: search.preview }),
	loader: ({ deps }) => getEditorData({ data: deps }),
	head: () =>
		seo({
			title: "Chart editor",
			description:
				"Create a bar, line, area, pie or donut chart from a CSV or spreadsheet. Style it, then download it as PNG, JPEG or SVG. No account needed.",
			path: "/editor",
		}),
	component: RouteComponent,
});

function RouteComponent() {
	const { name, missing, initial, record, registrationOpen } =
		Route.useLoaderData();
	const { preview } = Route.useSearch();

	if (missing) {
		return (
			<main className="flex h-dvh">
				<Empty>
					<EmptyHeader>
						<EmptyTitle>Chart not found</EmptyTitle>
						<EmptyDescription>
							It may have been deleted, or it belongs to another account.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button render={<Link to="/dashboard" />}>My charts</Button>
					</EmptyContent>
				</Empty>
			</main>
		);
	}

	return (
		<>
			<h1 className="sr-only">Chart editor</h1>
			<Editor
				initial={initial}
				name={name}
				record={record}
				registrationOpen={registrationOpen}
				modal={preview ? "preview" : ""}
			/>
		</>
	);
}
