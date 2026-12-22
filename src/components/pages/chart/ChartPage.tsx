import { Link } from "@tanstack/react-router";
import { Chart } from "@/components/chart/chart";
import { Brand } from "@/components/widgets/brand";
import { EmbedButton } from "@/components/widgets/share-dialog";
import { ThemeToggle } from "@/components/widgets/theme-toggle";
import type { Config } from "@/lib/model";

/** A published chart's public page. */
export function ChartPage({ id, c }: { id: string; c: Config }) {
	return (
		<>
			<header className="flex h-16 items-center gap-2 border-b px-4 sm:px-6">
				<Brand />
				<div className="flex-1" />
				<ThemeToggle />
				<EmbedButton c={c} id={id} />
			</header>
			<main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
				<div className="flex flex-col gap-2">
					<h1 className="break-words font-semibold text-2xl tracking-tight">
						{c.title}
					</h1>
					{c.subtitle && <p className="text-muted-foreground">{c.subtitle}</p>}
					{c.description && (
						<p className="whitespace-pre-wrap break-words text-muted-foreground text-sm">
							{c.description}
						</p>
					)}
				</div>
				<div
					style={{
						height: c.height,
						maxWidth: c.width,
						width: "100%",
						margin: "auto",
					}}
				>
					<Chart config={{ ...c, showTitle: false }} />
				</div>
				<p className="text-muted-foreground text-xs">
					Created with{" "}
					<Link className="underline underline-offset-4" to="/">
						Plotkit
					</Link>
				</p>
			</main>
		</>
	);
}
