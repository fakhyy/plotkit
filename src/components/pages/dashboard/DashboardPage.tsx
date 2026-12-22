import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
	ChartColumnIncreasingIcon,
	CopyIcon,
	EyeIcon,
	GlobeIcon,
	GlobeLockIcon,
	LogOutIcon,
	MoreHorizontalIcon,
	PencilIcon,
	PlusIcon,
	SearchIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import {
	Menu,
	MenuItem,
	MenuPopup,
	MenuSeparator,
	MenuTrigger,
} from "@/components/ui/menu";
import {
	Select,
	SelectItem,
	SelectPopup,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { toastManager } from "@/components/ui/toast";
import { Brand } from "@/components/widgets/brand";
import { ConfirmDialog } from "@/components/widgets/confirm-dialog";
import { ThemeToggle } from "@/components/widgets/theme-toggle";
import { useDebounce } from "@/hooks/use-debounce";
import { manageChart } from "@/lib/charts.functions";
import { logout } from "@/lib/logout";

export type ChartRow = {
	id: string;
	title: string;
	type: string;
	published: boolean;
	views: number;
	updated: Date;
};

type Action = "Duplicate" | "Delete" | "Publish" | "Unpublish";
const statuses = ["All", "Published", "Draft"] as const;

/** The signed-in user's charts with stats, search and per-chart actions. */
export function DashboardPage({ rows }: { rows: ChartRow[] }) {
	const router = useRouter();
	const navigate = useNavigate();
	const manage = useServerFn(manageChart);
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState<(typeof statuses)[number]>("All");
	const [doomed, setDoomed] = useState<ChartRow | null>(null);
	const search = useDebounce(query, 150).toLowerCase();

	const live = rows.filter((x) => x.published).length;
	const list = rows.filter(
		(x) =>
			x.title.toLowerCase().includes(search) &&
			(status === "All" || x.published === (status === "Published")),
	);

	async function run(x: ChartRow, action: Action) {
		try {
			await manage({ data: { id: x.id, action } });
			if (action === "Publish") {
				// Open the editor straight on its share dialog.
				await navigate({ to: "/editor", search: { id: x.id } });
			} else {
				await router.invalidate();
			}
		} catch {
			toastManager.add({
				type: "error",
				title: "Unable to update chart",
				description: "Refresh the page and try again.",
			});
		}
	}

	const stats = {
		"Total charts": rows.length,
		Published: live,
		Drafts: rows.length - live,
		Views: rows.reduce((n, r) => n + r.views, 0),
	};

	return (
		<>
			<header className="flex h-16 items-center gap-2 border-b px-4 sm:px-6">
				<Brand />
				<div className="flex-1" />
				<ThemeToggle />
				<Button variant="ghost" onClick={logout}>
					<LogOutIcon />
					Sign out
				</Button>
			</header>
			<main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
				<div className="flex items-center justify-between gap-4">
					<h1 className="font-semibold text-2xl tracking-tight">My charts</h1>
					<Button render={<Link to="/editor" />}>
						<PlusIcon /> Create chart
					</Button>
				</div>

				<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
					{Object.entries(stats).map(([label, n]) => (
						<Card key={label}>
							<CardHeader className="p-4">
								<CardDescription>{label}</CardDescription>
								<CardTitle className="font-semibold text-2xl tabular-nums">
									{n}
								</CardTitle>
							</CardHeader>
						</Card>
					))}
				</div>

				<section className="flex flex-col gap-4">
					<div className="flex flex-wrap items-center gap-2">
						<h2 className="me-auto font-medium max-sm:w-full">
							Recently updated
						</h2>
						<InputGroup className="flex-1 sm:max-w-64">
							<InputGroupAddon>
								<SearchIcon />
							</InputGroupAddon>
							<InputGroupInput
								aria-label="Search charts"
								placeholder="Search charts"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
							/>
						</InputGroup>
						<Select value={status} onValueChange={(v) => setStatus(v ?? "All")}>
							<SelectTrigger aria-label="Status" className="w-32">
								<SelectValue />
							</SelectTrigger>
							<SelectPopup>
								{statuses.map((s) => (
									<SelectItem key={s} value={s}>
										{s}
									</SelectItem>
								))}
							</SelectPopup>
						</Select>
					</div>

					{list.length ? (
						<div className="overflow-hidden rounded-lg border">
							<Table>
								<TableHeader className="bg-muted/50">
									<TableRow>
										<TableHead className="ps-4">Title</TableHead>
										<TableHead className="max-md:hidden">Type</TableHead>
										<TableHead>Status</TableHead>
										<TableHead className="text-right max-sm:hidden">
											Views
										</TableHead>
										<TableHead className="max-md:hidden">Updated</TableHead>
										<TableHead className="w-12">
											<span className="sr-only">Actions</span>
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{list.map((x) => (
										<TableRow key={x.id}>
											<TableCell className="w-full max-w-0 ps-4">
												<Link
													className="block truncate font-medium underline-offset-4 hover:underline"
													to="/editor"
													search={{ id: x.id }}
												>
													{x.title}
												</Link>
											</TableCell>
											<TableCell className="text-muted-foreground max-md:hidden">
												{x.type}
											</TableCell>
											<TableCell>
												<Badge variant={x.published ? "success" : "secondary"}>
													{x.published ? "Published" : "Draft"}
												</Badge>
											</TableCell>
											<TableCell className="text-right tabular-nums max-sm:hidden">
												{x.views}
											</TableCell>
											<TableCell className="text-muted-foreground tabular-nums max-md:hidden">
												{new Date(x.updated).toISOString().slice(0, 10)}
											</TableCell>
											<TableCell>
												<Menu>
													<MenuTrigger
														render={
															<Button
																variant="ghost"
																size="icon-sm"
																aria-label={`Actions for ${x.title}`}
															/>
														}
													>
														<MoreHorizontalIcon />
													</MenuTrigger>
													<MenuPopup align="end" className="w-40">
														<MenuItem
															onClick={() =>
																navigate({
																	to: "/editor",
																	search: { id: x.id },
																})
															}
														>
															<PencilIcon /> Edit
														</MenuItem>
														<MenuItem
															onClick={() =>
																navigate({
																	to: "/editor",
																	search: { id: x.id, preview: true },
																})
															}
														>
															<EyeIcon /> Preview
														</MenuItem>
														<MenuItem onClick={() => run(x, "Duplicate")}>
															<CopyIcon /> Duplicate
														</MenuItem>
														<MenuItem
															onClick={() =>
																run(x, x.published ? "Unpublish" : "Publish")
															}
														>
															{x.published ? <GlobeLockIcon /> : <GlobeIcon />}
															{x.published ? "Unpublish" : "Publish"}
														</MenuItem>
														<MenuSeparator />
														<MenuItem
															variant="destructive"
															onClick={() => setDoomed(x)}
														>
															<Trash2Icon /> Delete
														</MenuItem>
													</MenuPopup>
												</Menu>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					) : (
						<Empty className="rounded-lg border">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									{rows.length ? <SearchIcon /> : <ChartColumnIncreasingIcon />}
								</EmptyMedia>
								<EmptyTitle>
									{rows.length ? "No matching charts" : "No charts yet"}
								</EmptyTitle>
								<EmptyDescription>
									{rows.length
										? "Try another search or status."
										: "Create your first chart to start your collection."}
								</EmptyDescription>
							</EmptyHeader>
							{!rows.length && (
								<EmptyContent>
									<Button variant="outline" render={<Link to="/editor" />}>
										<PlusIcon /> New chart
									</Button>
								</EmptyContent>
							)}
						</Empty>
					)}
				</section>
			</main>
			<ConfirmDialog
				open={!!doomed}
				close={() => setDoomed(null)}
				title="Delete this chart permanently?"
				description="Its public link and embeds will stop working. This cannot be undone."
				action="Delete"
				onConfirm={() => doomed && run(doomed, "Delete")}
			/>
		</>
	);
}
