import { Link } from "@tanstack/react-router";
import { Brand } from "@/components/widgets/brand";
import { site } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { sections } from "./LandingHeader";
import { container } from "./styles";

const linkClass =
	"text-muted-foreground transition-colors hover:text-foreground";

export function LandingFooter({
	signedIn,
	registrationOpen,
}: {
	signedIn: boolean;
	registrationOpen: boolean;
}) {
	return (
		<footer className="border-t">
			<div
				className={cn(
					container,
					"grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]",
				)}
			>
				<div className="flex flex-col gap-3">
					<Brand />
					<p className="max-w-xs text-muted-foreground text-sm">
						A free online chart maker. Turn a spreadsheet into a chart you can
						download, share or embed.
					</p>
				</div>
				<nav aria-label="Product" className="flex flex-col gap-2.5 text-sm">
					<h2 className="font-medium">Product</h2>
					<Link className={linkClass} to="/editor">
						Chart editor
					</Link>
					<Link className={linkClass} to="/dashboard">
						My charts
					</Link>
					{!signedIn && registrationOpen && (
						<Link className={linkClass} to="/sign-up">
							Create an account
						</Link>
					)}
				</nav>
				<nav
					aria-label="On this page"
					className="flex flex-col gap-2.5 text-sm"
				>
					<h2 className="font-medium">On this page</h2>
					{sections.map(({ id, label }) => (
						<a key={id} className={linkClass} href={`#${id}`}>
							{label}
						</a>
					))}
				</nav>
			</div>
			<div className="border-t">
				<div
					className={cn(
						container,
						"flex flex-wrap items-center justify-between gap-2 py-6 text-muted-foreground text-xs",
					)}
				>
					<p>© {new Date().getFullYear()} Plotkit. MIT licensed.</p>
					<p>
						Free and open source.{" "}
						<a
							className="underline-offset-4 hover:text-foreground hover:underline"
							href={site.repo}
							target="_blank"
							rel="noopener"
						>
							Star it on GitHub
						</a>
						.
					</p>
				</div>
			</div>
		</footer>
	);
}
