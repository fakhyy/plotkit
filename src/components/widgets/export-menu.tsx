import {
	ClipboardCopyIcon,
	DownloadIcon,
	FileSpreadsheetIcon,
	ImageIcon,
	PenToolIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Menu,
	MenuGroup,
	MenuGroupLabel,
	MenuItem,
	MenuPopup,
	MenuSeparator,
	MenuShortcut,
	MenuTrigger,
} from "@/components/ui/menu";
import { toastManager } from "@/components/ui/toast";
import type { Format } from "@/lib/export";
import { type Config, schema } from "@/lib/model";

// Loaded on first use to keep the exporter out of the editor bundle.
const load = () => import("@/lib/export");

const images = [
	{ format: "png", label: "PNG image", hint: "2×", icon: ImageIcon },
	{ format: "jpeg", label: "JPEG image", hint: "2×", icon: ImageIcon },
	{ format: "svg", label: "SVG vector", hint: "", icon: PenToolIcon },
] as const;

export function ExportMenu({
	c,
	compact = false,
	className,
}: {
	c: Config;
	compact?: boolean;
	className?: string;
}) {
	async function attempt(work: (valid: Config) => Promise<void>) {
		const valid = schema.safeParse(c);
		if (!valid.success) {
			toastManager.add({
				type: "error",
				title: "Check your chart",
				description: valid.error.issues[0].message,
			});
			return;
		}
		try {
			await work(valid.data);
		} catch {
			toastManager.add({
				type: "error",
				title: "Export failed",
				description: "Your browser could not create this file.",
			});
		}
	}

	const download = (format: Format) =>
		attempt(async (valid) => {
			const { render, filename } = await load();
			const url = URL.createObjectURL(await render(valid, format));
			const link = document.createElement("a");
			link.href = url;
			link.download = filename(valid.title, format);
			link.click();
			setTimeout(() => URL.revokeObjectURL(url), 10000);
		});

	const copy = () =>
		attempt(async (valid) => {
			// Safari only accepts a clipboard write started inside the click itself.
			const png = load().then(({ render }) => render(valid, "png"));
			await navigator.clipboard.write([
				new ClipboardItem({ "image/png": png }),
			]);
			toastManager.add({ type: "success", title: "Image copied" });
		});

	return (
		<Menu>
			<MenuTrigger
				render={
					<Button
						variant={compact ? "ghost" : "outline"}
						size={compact ? "icon-sm" : "default"}
						aria-label={compact ? "Export" : undefined}
						className={className}
					/>
				}
			>
				<DownloadIcon />
				{!compact && "Export"}
			</MenuTrigger>
			<MenuPopup align="end" className="w-52">
				<MenuGroup>
					<MenuGroupLabel>
						{c.width} × {c.height} px
					</MenuGroupLabel>
					{images.map(({ format, label, hint, icon: Icon }) => (
						<MenuItem key={format} onClick={() => download(format)}>
							<Icon /> {label}
							{hint && <MenuShortcut>{hint}</MenuShortcut>}
						</MenuItem>
					))}
					<MenuItem onClick={copy}>
						<ClipboardCopyIcon /> Copy image
					</MenuItem>
				</MenuGroup>
				<MenuSeparator />
				<MenuItem onClick={() => download("csv")}>
					<FileSpreadsheetIcon /> CSV data
				</MenuItem>
			</MenuPopup>
		</Menu>
	);
}
