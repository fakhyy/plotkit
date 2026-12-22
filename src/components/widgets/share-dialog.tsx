import {
	CheckIcon,
	CodeXmlIcon,
	CopyIcon,
	ExternalLinkIcon,
	XIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogPanel,
	DialogPopup,
	DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectItem,
	SelectPopup,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/widgets/confirm-dialog";
import { snippet } from "@/lib/embed";
import type { Config } from "@/lib/model";

const row = "w-full flex-row items-center justify-between gap-4";

function CopyButton({ value }: { value: string }) {
	const [state, set] = useState<"Copy" | "Copied" | "Copy failed">("Copy");
	const Icon = { Copy: CopyIcon, Copied: CheckIcon, "Copy failed": XIcon }[
		state
	];
	return (
		<Button
			variant="outline"
			onClick={async () => {
				try {
					await navigator.clipboard.writeText(value);
					set("Copied");
				} catch {
					set("Copy failed");
				}
				setTimeout(() => set("Copy"), 1800);
			}}
		>
			<Icon />
			{state}
		</Button>
	);
}

/** Public link and iframe code for a published chart. */
export function ShareDialog({
	id,
	c,
	close,
	unpublish,
}: {
	id: string;
	c: Config;
	close: () => void;
	unpublish?: () => void;
}) {
	const [height, setHeight] = useState(c.height);
	const [full, setFull] = useState(true);
	const [query, setQuery] = useState<Record<string, string>>({});
	const [asking, ask] = useState(false);

	const base = window.location.origin;
	const link = `${base}/chart/${id}`;
	const src = `${base}/embed/${id}${Object.keys(query).length ? `?${new URLSearchParams(query)}` : ""}`;
	const html = snippet(
		src,
		full ? "100%" : String(c.width),
		Math.min(2400, Math.max(180, height)),
		c.title,
	);

	return (
		<Dialog open onOpenChange={(open) => !open && close()}>
			<DialogPopup className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Share &amp; embed</DialogTitle>
					<DialogDescription>
						Your chart is public. Updates appear at the same URL.
					</DialogDescription>
				</DialogHeader>
				<DialogPanel className="flex min-w-0 flex-col gap-4">
					<Field className="w-full">
						<FieldLabel>Public link</FieldLabel>
						<div className="flex w-full gap-2">
							<Input readOnly value={link} onFocus={(e) => e.target.select()} />
							<CopyButton value={link} />
							<Button
								variant="outline"
								size="icon"
								aria-label="Open public chart"
								// biome-ignore lint/a11y/useAnchorContent: the Button children are the link content
								render={<a href={link} target="_blank" rel="noopener" />}
							>
								<ExternalLinkIcon />
							</Button>
						</div>
					</Field>
					<Separator />
					<Field className={row}>
						<FieldLabel>Responsive width</FieldLabel>
						<Switch checked={full} onCheckedChange={setFull} />
					</Field>
					<Field className={row}>
						<FieldLabel>Height (180–2400 px)</FieldLabel>
						<Input
							className="w-24"
							type="number"
							min={180}
							max={2400}
							value={height}
							onChange={(e) => setHeight(+e.target.value)}
						/>
					</Field>
					{Object.entries({
						transparent: "Transparent background",
						title: "Hide title",
						legend: "Hide legend",
					}).map(([key, label]) => (
						<Field className={row} key={key}>
							<FieldLabel>{label}</FieldLabel>
							<Switch
								checked={key in query}
								onCheckedChange={(on) => {
									const next = { ...query };
									if (on) next[key] = key === "transparent" ? "1" : "0";
									else delete next[key];
									setQuery(next);
								}}
							/>
						</Field>
					))}
					<Field className={row}>
						<FieldLabel>Theme</FieldLabel>
						<Select
							value={query.theme ?? "Original"}
							onValueChange={(theme) =>
								theme && setQuery({ ...query, theme: String(theme) })
							}
						>
							<SelectTrigger className="w-32">
								<SelectValue />
							</SelectTrigger>
							<SelectPopup>
								{["Original", "Light", "Dark"].map((t) => (
									<SelectItem key={t} value={t}>
										{t}
									</SelectItem>
								))}
							</SelectPopup>
						</Select>
					</Field>
					<Separator />
					<Field className="w-full">
						<div className="flex w-full items-center justify-between">
							<FieldLabel>Iframe code</FieldLabel>
							<CopyButton value={html} />
						</div>
						<Textarea
							readOnly
							value={html}
							className="break-all font-mono text-xs"
							onFocus={(e) => e.target.select()}
						/>
					</Field>
				</DialogPanel>
				<DialogFooter>
					{unpublish && (
						<Button
							variant="destructive-outline"
							className="sm:me-auto"
							onClick={() => ask(true)}
						>
							Unpublish
						</Button>
					)}
					<Button
						variant="outline"
						// biome-ignore lint/a11y/useAnchorContent: the Button children are the link content
						render={<a href={src} target="_blank" rel="noopener" />}
					>
						View embed <ExternalLinkIcon />
					</Button>
				</DialogFooter>
				{unpublish && (
					<ConfirmDialog
						open={asking}
						close={() => ask(false)}
						title="Unpublish this chart?"
						description="All public links and embeds will stop working until you publish it again."
						action="Disable links"
						onConfirm={unpublish}
					/>
				)}
			</DialogPopup>
		</Dialog>
	);
}

/** The "Embed" button on a public chart page. */
export function EmbedButton({ id, c }: { id: string; c: Config }) {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>
				<CodeXmlIcon /> Embed
			</Button>
			{open && <ShareDialog id={id} c={c} close={() => setOpen(false)} />}
		</>
	);
}
