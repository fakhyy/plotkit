import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
	ArrowUpRightIcon,
	CheckIcon,
	ChevronRightIcon,
	ChevronsUpDownIcon,
	CloudIcon,
	EyeIcon,
	FolderClosedIcon,
	LogOutIcon,
	MaximizeIcon,
	MonitorIcon,
	PencilIcon,
	Redo2Icon,
	SmartphoneIcon,
	TabletIcon,
	Undo2Icon,
	UserRoundIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Chart } from "@/components/chart/chart";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogHeader,
	DialogPanel,
	DialogPopup,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import {
	Select,
	SelectItem,
	SelectPopup,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toastManager } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Brand } from "@/components/widgets/brand";
import { ExportMenu } from "@/components/widgets/export-menu";
import { IconButton } from "@/components/widgets/icon-button";
import { ShareDialog } from "@/components/widgets/share-dialog";
import { ThemeToggle } from "@/components/widgets/theme-toggle";
import { saveChart } from "@/lib/charts.functions";
import { logout } from "@/lib/logout";
import { type Config, schema } from "@/lib/model";
import { cn } from "@/lib/utils";
import { AuthDialog } from "./AuthDialog";
import { Data } from "./Data";
import { Settings } from "./Settings";

const devices = {
	Desktop: MonitorIcon,
	Tablet: TabletIcon,
	Mobile: SmartphoneIcon,
};
const zooms = [50, 75, 100, 125, 150].map((value) => ({
	value,
	label: value === 100 ? "Fit" : `${value}%`,
}));

type Action = "" | "save" | "publish" | "unpublish";
type Modal = "" | "share" | "preview" | "login";
export type RecordInfo = { id: string; published: boolean; publicId: string };

function Account({
	person,
	login,
	compact = false,
}: {
	person?: string;
	login: () => void;
	compact?: boolean;
}) {
	const content = (
		<>
			<Avatar className="size-6">
				<AvatarFallback>
					{person ? (
						person[0].toUpperCase()
					) : (
						<UserRoundIcon className="size-3.5" />
					)}
				</AvatarFallback>
			</Avatar>
			{!compact && (
				<>
					<span className="truncate">{person || "Guest workspace"}</span>
					<ChevronsUpDownIcon className="text-muted-foreground" />
				</>
			)}
		</>
	);
	const props = {
		variant: "ghost" as const,
		size: compact ? ("icon" as const) : ("default" as const),
		"aria-label": compact ? "Account" : undefined,
		className: compact ? undefined : "min-w-0 shrink px-1.5",
	};
	if (!person) {
		return (
			<Button {...props} onClick={login}>
				{content}
			</Button>
		);
	}
	return (
		<Menu>
			<MenuTrigger render={<Button {...props} />}>{content}</MenuTrigger>
			<MenuPopup align="end" className="w-44">
				<MenuItem onClick={() => window.location.assign("/dashboard")}>
					<FolderClosedIcon /> My charts
				</MenuItem>
				<MenuItem onClick={logout}>
					<LogOutIcon /> Sign out
				</MenuItem>
			</MenuPopup>
		</Menu>
	);
}

/** The full chart editor: data on the left, preview in the middle, styling on the right. */
export function Editor({
	initial,
	name,
	record,
	registrationOpen,
	modal,
}: {
	initial: Config;
	name?: string;
	record?: RecordInfo;
	registrationOpen: boolean;
	modal: Modal;
}) {
	const navigate = useNavigate();
	const save = useServerFn(saveChart);
	const [c, set] = useState(initial);
	const [info, setInfo] = useState(record);
	const [person, setPerson] = useState(name);
	const [dialog, open] = useState<Modal>(modal);
	const [device, setDevice] = useState(0);
	const [tab, setTab] = useState("Preview");
	const [zoom, setZoom] = useState(100);
	const [busy, setBusy] = useState(false);
	const [saved, setSaved] = useState<Config | null>(record ? initial : null);
	const [renaming, setRenaming] = useState(false);
	const [past, setPast] = useState<Config[]>([]);
	const [future, setFuture] = useState<Config[]>([]);
	const intent = useRef<Action>("");
	const dirty = saved !== c && (!!saved || c !== initial);

	function patch(p: Partial<Config>) {
		setPast([...past.slice(-49), c]);
		setFuture([]);
		set({ ...c, ...p } as Config);
	}

	function step(back = true) {
		const next = (back ? past : future).at(-1);
		if (!next) return;
		setPast(back ? past.slice(0, -1) : [...past, c]);
		setFuture(back ? [...future, c] : future.slice(0, -1));
		set(next);
	}

	useEffect(() => {
		function key(e: KeyboardEvent) {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !dialog) {
				e.preventDefault();
				step(!e.shiftKey);
			}
		}
		function warn(e: BeforeUnloadEvent) {
			if (dirty) e.preventDefault();
		}
		window.addEventListener("keydown", key);
		window.addEventListener("beforeunload", warn);
		return () => {
			window.removeEventListener("keydown", key);
			window.removeEventListener("beforeunload", warn);
		};
	});

	// Leaving the page would lose a guest's edits, so guests sign in in a dialog.
	function login(action: Action) {
		if (!action && !dirty) return window.location.assign("/login");
		intent.current = action;
		open("login");
	}

	async function persist(action: Action, authenticated = !!person) {
		const valid = schema.safeParse(c);
		if (!valid.success) {
			toastManager.add({
				type: "error",
				title: "Check your chart",
				description: valid.error.issues[0].message,
			});
			return;
		}
		if (!authenticated) return login(action);
		setBusy(true);
		try {
			const next = await save({
				data: {
					config: valid.data,
					id: info?.id,
					publish:
						action === "publish"
							? true
							: action === "unpublish"
								? false
								: undefined,
				},
			});
			setInfo(next);
			setSaved(c);
			if (next.id !== info?.id) {
				// Keep the URL pointing at the saved chart without reloading the editor.
				await navigate({
					to: "/editor",
					search: { id: next.id },
					replace: true,
				});
			}
			open(action === "publish" ? "share" : "");
		} catch {
			toastManager.add({
				type: "error",
				title: "Could not save",
				description: "Check your connection and session.",
			});
		} finally {
			setBusy(false);
		}
	}

	const close = () => open("");
	const width = [c.width, 540, 340][device];
	const pane = (name: string) => cn(tab !== name && "max-lg:hidden");

	return (
		<div className="flex h-dvh flex-col text-sm">
			<header className="flex h-14 shrink-0 items-center gap-1 border-b px-3 sm:gap-2 lg:px-4">
				<Brand leaving />
				<Separator orientation="vertical" className="mx-1 my-4 max-lg:hidden" />
				<Button
					variant="ghost"
					className="text-muted-foreground max-lg:hidden"
					onClick={() =>
						window.location.assign(
							person ? "/dashboard" : "/login?redirect=%2Fdashboard",
						)
					}
				>
					<FolderClosedIcon />
					My charts
				</Button>
				<ChevronRightIcon className="size-4 text-muted-foreground max-lg:hidden" />
				{renaming ? (
					<Input
						autoFocus
						aria-label="Chart title"
						className="w-60 max-md:hidden"
						value={c.title}
						onChange={(e) => patch({ title: e.target.value })}
						onBlur={() => setRenaming(false)}
						onKeyDown={(e) => {
							if (e.key === "Enter") setRenaming(false);
						}}
					/>
				) : (
					<Button
						variant="ghost"
						className="min-w-0 max-w-60 shrink max-md:hidden"
						onClick={() => setRenaming(true)}
					>
						<span className="truncate">{c.title || "Untitled"}</span>
						<PencilIcon className="size-3.5 text-muted-foreground" />
					</Button>
				)}
				<div className="flex-1" />
				<IconButton label="Undo" disabled={!past.length} onClick={() => step()}>
					<Undo2Icon />
				</IconButton>
				<IconButton
					label="Redo"
					disabled={!future.length}
					onClick={() => step(false)}
				>
					<Redo2Icon />
				</IconButton>
				<Separator orientation="vertical" className="mx-1 my-4 max-md:hidden" />
				<Button
					variant="ghost"
					aria-label="Save chart"
					disabled={busy || saved === c}
					onClick={() => persist("save")}
				>
					{saved === c ? <CheckIcon /> : <CloudIcon />}
					<span className="max-md:hidden">
						{busy ? "Saving…" : saved === c ? "Saved" : "Save"}
					</span>
				</Button>
				<Button
					variant="outline"
					className="max-md:hidden"
					onClick={() => open("preview")}
				>
					<EyeIcon />
					Preview
				</Button>
				<ExportMenu c={c} className="max-md:hidden" />
				<Button
					disabled={busy}
					onClick={() =>
						info?.published && saved === c ? open("share") : persist("publish")
					}
				>
					{info?.published ? (saved === c ? "Embed" : "Update") : "Publish"}
					<ArrowUpRightIcon />
				</Button>
			</header>

			<nav className="flex shrink-0 items-center gap-2 border-b p-2 lg:hidden">
				<ToggleGroup
					aria-label="Workspace panel"
					className="flex-1"
					value={[tab]}
					onValueChange={([next]) => next && setTab(next)}
				>
					{["Data", "Preview", "Customize"].map((t) => (
						<ToggleGroupItem className="flex-1" value={t} key={t}>
							{t}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<Account compact person={person} login={() => login("")} />
			</nav>

			<div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1 lg:grid-cols-[19rem_minmax(0,1fr)_17rem] xl:grid-cols-[22rem_minmax(0,1fr)_20rem]">
				<div
					className={cn(
						"flex min-h-0 min-w-0 flex-col lg:border-e",
						pane("Data"),
					)}
				>
					<Data c={c} patch={patch} className="flex-1" />
					<footer className="flex h-14 shrink-0 items-center justify-between gap-2 border-t px-3">
						<Account person={person} login={() => login("")} />
						<ThemeToggle />
					</footer>
				</div>

				<main
					className={cn(
						"flex min-h-0 min-w-0 flex-col items-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-muted/40 bg-size-[16px_16px]",
						pane("Preview"),
					)}
				>
					<div className="mt-4 flex items-center gap-1 rounded-lg border bg-background p-1 shadow-xs">
						<ToggleGroup
							aria-label="Preview device"
							size="sm"
							value={[String(device)]}
							onValueChange={([next]) => next && setDevice(+next)}
						>
							{Object.entries(devices).map(([label, Icon], i) => (
								<ToggleGroupItem
									key={label}
									value={String(i)}
									aria-label={label}
									title={label}
								>
									<Icon />
								</ToggleGroupItem>
							))}
						</ToggleGroup>
						<Separator orientation="vertical" className="my-1.5" />
						<Select
							items={zooms}
							value={zoom}
							onValueChange={(next) => next && setZoom(next)}
						>
							<SelectTrigger
								aria-label="Zoom"
								size="sm"
								className="w-24 border-0 bg-transparent shadow-none before:hidden dark:bg-transparent"
							>
								<SelectValue />
							</SelectTrigger>
							<SelectPopup>
								{zooms.map((z) => (
									<SelectItem key={z.value} value={z.value}>
										{z.label}
									</SelectItem>
								))}
							</SelectPopup>
						</Select>
						<Separator orientation="vertical" className="my-1.5" />
						<IconButton
							label="Full preview"
							size="icon-sm"
							onClick={() => open("preview")}
						>
							<MaximizeIcon />
						</IconButton>
						<ExportMenu compact c={c} className="md:hidden" />
					</div>
					<div className="flex min-h-0 w-full flex-1 overflow-auto p-3 sm:p-6">
						<div
							className="m-auto max-h-full min-h-[min(25rem,100%)] flex-none"
							style={{
								width: `min(${(width * zoom) / 100}px, ${zoom}%)`,
								aspectRatio: `${device ? width : c.width}/${c.height}`,
							}}
						>
							<Chart config={c} />
						</div>
					</div>
					<div className="mb-4 font-mono text-muted-foreground text-xs">
						{width} × {c.height} px
					</div>
				</main>

				<Settings c={c} patch={patch} className={pane("Customize")} />
			</div>

			{dialog === "share" && info && (
				<ShareDialog
					c={saved || c}
					id={info.publicId}
					close={close}
					unpublish={() => {
						close();
						persist("unpublish");
					}}
				/>
			)}
			{dialog === "preview" && (
				<Dialog open onOpenChange={(next) => !next && close()}>
					<DialogPopup className="sm:max-w-[min(1100px,calc(100%-2rem))]">
						<DialogHeader>
							<DialogTitle>Preview</DialogTitle>
						</DialogHeader>
						<DialogPanel>
							<div
								className="mx-auto w-full"
								style={{
									height: `min(70dvh, ${c.height}px)`,
									maxWidth: c.width,
								}}
							>
								<Chart config={c} />
							</div>
						</DialogPanel>
					</DialogPopup>
				</Dialog>
			)}
			{dialog === "login" && (
				<AuthDialog
					registrationOpen={registrationOpen}
					close={close}
					done={(n) => {
						setPerson(n);
						close();
						if (intent.current) persist(intent.current, true);
					}}
				/>
			)}
		</div>
	);
}
