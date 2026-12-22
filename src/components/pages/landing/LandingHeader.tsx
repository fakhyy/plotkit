import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/widgets/brand";
import { IconButton } from "@/components/widgets/icon-button";
import { ThemeToggle } from "@/components/widgets/theme-toggle";
import { site } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { container } from "./styles";

export const sections = [
	{ id: "features", label: "Features" },
	{ id: "tour", label: "Product tour" },
	{ id: "how-it-works", label: "How it works" },
	{ id: "open-source", label: "Open source" },
	{ id: "faq", label: "FAQ" },
] as const;

export function LandingHeader({ signedIn }: { signedIn: boolean }) {
	return (
		<header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/64">
			<div className={cn(container, "flex h-16 items-center gap-2")}>
				<Brand />
				<nav
					aria-label="Main"
					className="ms-6 hidden items-center gap-1 md:flex"
				>
					{sections.map(({ id, label }) => (
						<a
							key={id}
							href={`#${id}`}
							className="rounded-md px-3 py-1.5 text-muted-foreground text-sm transition-colors hover:bg-accent hover:text-foreground"
						>
							{label}
						</a>
					))}
				</nav>
				<div className="flex-1" />
				<IconButton
					label="Star Plotkit on GitHub"
					// biome-ignore lint/a11y/useAnchorContent: IconButton sets aria-label
					render={<a href={site.repo} target="_blank" rel="noopener" />}
				>
					<GithubIcon aria-hidden="true" />
				</IconButton>
				<ThemeToggle />
				<Button
					variant="ghost"
					className="max-sm:hidden"
					render={<Link to={signedIn ? "/dashboard" : "/login"} />}
				>
					{signedIn ? "My charts" : "Sign in"}
				</Button>
				<Button render={<Link to="/editor" />}>
					{signedIn ? "New chart" : "Start for free"}
					<ArrowRightIcon className="max-sm:hidden" />
				</Button>
			</div>
		</header>
	);
}
