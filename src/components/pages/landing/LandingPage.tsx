import { Link } from "@tanstack/react-router";
import {
	ArrowRightIcon,
	ArrowUpRightIcon,
	BookOpenIcon,
	ChartColumnIncreasingIcon,
	CheckIcon,
	CodeXmlIcon,
	DownloadIcon,
	FileTextIcon,
	LayoutDashboardIcon,
	type LucideIcon,
	MailIcon,
	MonitorSmartphoneIcon,
	NewspaperIcon,
	PaletteIcon,
	PresentationIcon,
	SheetIcon,
	ShieldCheckIcon,
	Undo2Icon,
} from "lucide-react";
import { GithubIcon } from "@/components/icons";
import {
	Accordion,
	AccordionItem,
	AccordionPanel,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Config, type Kind, palettes, sample } from "@/lib/model";
import { shapes } from "@/lib/preview";
import { site } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { Demo } from "./Demo";
import { FeatureTour, Frame } from "./FeatureTour";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";
import { container, eyebrow, heading, lead } from "./styles";

const useCases: { icon: LucideIcon; label: string }[] = [
	{ icon: FileTextIcon, label: "Reports" },
	{ icon: NewspaperIcon, label: "Blog posts" },
	{ icon: PresentationIcon, label: "Slide decks" },
	{ icon: LayoutDashboardIcon, label: "Dashboards" },
	{ icon: MailIcon, label: "Newsletters" },
];

const features: { icon: LucideIcon; title: string; text: string }[] = [
	{
		icon: SheetIcon,
		title: "Import in seconds",
		text: "Upload a CSV or paste cells from any spreadsheet. Plotkit checks the data and tells you exactly what to fix.",
	},
	{
		icon: ChartColumnIncreasingIcon,
		title: "Five chart types",
		text: "Bar, line, area, pie and donut. Switch at any time without losing your data or styling.",
	},
	{
		icon: PaletteIcon,
		title: "Full design control",
		text: "Colors, fonts, axes, legend, tooltips, number formats, padding and corners: all adjustable.",
	},
	{
		icon: MonitorSmartphoneIcon,
		title: "Responsive preview",
		text: "See how the chart reads on desktop, tablet and phone before anyone else does.",
	},
	{
		icon: DownloadIcon,
		title: "High-resolution export",
		text: "PNG and JPEG at twice the size, SVG for print, and CSV for the numbers behind it.",
	},
	{
		icon: CodeXmlIcon,
		title: "Live embeds",
		text: "One line of HTML puts an interactive chart on your site. Save a change and every embed updates.",
	},
	{
		icon: Undo2Icon,
		title: "Undo everything",
		text: "Experiment freely. Every edit can be undone and redone with the usual keyboard shortcuts.",
	},
	{
		icon: ShieldCheckIcon,
		title: "Private until published",
		text: "Drafts are visible only to you. Unpublish at any time and public links and embeds stop working.",
	},
];

const example = (type: Kind, data: string[][], colors: string[]) =>
	({ ...sample(type), data, colors }) as Config;
const points = (...series: number[][]) => [
	["x", ...series.map((_, i) => `s${i}`)],
	...series[0].map((_, r) => [`r${r}`, ...series.map((s) => String(s[r]))]),
];

const gallery = [
	{
		name: "Bar",
		use: "Compare amounts side by side.",
		config: example(
			"Bar",
			points([34, 52, 41, 63, 78], [22, 31, 38, 35, 49]),
			palettes.Studio,
		),
	},
	{
		name: "Line",
		use: "Follow a change over time.",
		config: example(
			"Line",
			points([18, 26, 22, 39, 44, 61], [40, 37, 42, 33, 30, 27]),
			palettes.Ocean,
		),
	},
	{
		name: "Area",
		use: "Show a trend and its volume.",
		config: example(
			"Area",
			points([30, 48, 42, 60, 55, 74], [16, 22, 28, 25, 36, 41]),
			palettes.Meadow,
		),
	},
	{
		name: "Pie",
		use: "Split a whole into parts.",
		config: example("Pie", points([44, 27, 18, 11]), palettes.Ocean),
	},
	{
		name: "Donut",
		use: "Compare splits as rings.",
		config: example(
			"Donut",
			points([38, 24, 21, 17], [30, 32, 16, 22]),
			palettes.Studio,
		),
	},
];

const steps = [
	{
		title: "Add your data",
		text: "Import a CSV, paste from a spreadsheet or type it in. No account needed.",
	},
	{
		title: "Design the chart",
		text: "Pick a chart type, then adjust colors, labels and layout until it looks right.",
	},
	{
		title: "Share it",
		text: "Download an image, or sign in to publish a link and embed the live chart.",
	},
];

// Product facts, not marketing numbers.
const facts = [
	{ value: "5", label: "chart types" },
	{ value: "4", label: "export formats" },
	{ value: "1,000", label: "rows per chart" },
	{ value: "10", label: "series per chart" },
];

const selfHost = [
	"Runs with one Docker Compose command",
	"Your charts and view counts stay in your own PostgreSQL database",
	"Single-user by default; set MULTI_USER=true to open sign-ups",
	"Google, GitHub and email reset are optional",
];

const commands = [
	`git clone ${site.repo}.git`,
	"cd plotkit",
	"cp .env.example .env   # then fill in the secrets",
	"docker compose up -d",
];

const questions = [
	[
		"Do I need an account?",
		"Not to make a chart. You can build one and download it straight away. A free account lets you save charts, publish them and embed them on your site.",
	],
	[
		"Who can see my data?",
		"Drafts are visible only to you. Once you publish a chart, anyone with its link can see the chart and the data behind it. Unpublish it and the link stops working.",
	],
	[
		"What happens to embeds when I edit a chart?",
		"Save the change and every embed shows it the next time it loads. There is no code to update.",
	],
	[
		"Where can I embed a chart?",
		"Anywhere that accepts an iframe: a custom HTML block in your website builder, a CMS, a documentation site or your own pages.",
	],
	[
		"Which file formats can I import?",
		"CSV and TSV files up to 400 KB, or cells pasted straight from Excel, Google Sheets or Numbers. The first column holds the labels and every other column is a series.",
	],
	[
		"Can I host Plotkit myself?",
		"Yes. Plotkit is open source under the MIT license. Clone the repository, copy .env.example to .env and run docker compose up. Only the first account can sign up unless you set MULTI_USER=true.",
	],
];

function SectionHeading({
	label,
	title,
	text,
}: {
	label: string;
	title: string;
	text?: string;
}) {
	return (
		<div className="mx-auto max-w-2xl text-center">
			<p className={eyebrow}>{label}</p>
			<h2 className={cn(heading, "mt-3")}>{title}</h2>
			{text && <p className={cn(lead, "mt-4")}>{text}</p>}
		</div>
	);
}

export function LandingPage({
	signedIn,
	registrationOpen,
}: {
	signedIn: boolean;
	registrationOpen: boolean;
}) {
	// The hosted instance shouldn't advertise itself.
	const isHosted = site.url === site.hostedUrl;

	return (
		<>
			<LandingHeader signedIn={signedIn} />
			<main>
				{/* Hero */}
				<section className="relative overflow-hidden">
					<div
						aria-hidden
						className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[24px_24px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]"
					/>
					<div
						aria-hidden
						className="pointer-events-none absolute -top-40 left-1/2 h-112 w-4xl -translate-x-1/2 rounded-full bg-brand/16 blur-3xl"
					/>
					<div
						className={cn(
							container,
							"relative pt-16 pb-20 text-center sm:pt-24",
						)}
					>
						<Badge
							variant="outline"
							size="lg"
							className="rounded-full bg-background/60 px-3 hover:bg-accent"
							// biome-ignore lint/a11y/useAnchorContent: the Badge children are the link content
							render={<a href={site.repo} target="_blank" rel="noopener" />}
						>
							<span className="size-1.5 rounded-full bg-brand" />
							Free and open source · Star on GitHub
							<ArrowUpRightIcon className="size-3.5" />
						</Badge>
						<h1 className="mx-auto mt-6 max-w-4xl text-balance font-semibold text-4xl tracking-tighter sm:text-6xl">
							Turn spreadsheets into{" "}
							<span className="text-brand">charts worth sharing</span>
						</h1>
						<p
							className={cn(
								lead,
								"mx-auto mt-6 max-w-2xl text-balance sm:text-xl",
							)}
						>
							Paste your data, design a beautiful chart in minutes, then
							download it or embed it live on your website. Edits show up
							everywhere it is shared.
						</p>
						<div className="mt-10 flex flex-wrap items-center justify-center gap-3">
							<Button size="xl" render={<Link to="/editor" />}>
								Make a chart
								<ArrowRightIcon />
							</Button>
							<Button
								size="xl"
								variant="outline"
								// biome-ignore lint/a11y/useAnchorContent: the Button children are the link content
								render={<a href="#tour" />}
							>
								Take the tour
							</Button>
						</div>
						<ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-muted-foreground text-sm">
							{[
								"No account needed",
								"Export PNG, SVG or CSV",
								"Embed anywhere",
							].map((item) => (
								<li key={item} className="flex items-center gap-1.5">
									<CheckIcon className="size-4 text-brand" />
									{item}
								</li>
							))}
						</ul>

						{/* Product preview */}
						<div className="relative mx-auto mt-16 max-w-5xl text-left">
							<div
								aria-hidden
								className="absolute -inset-x-6 -inset-y-4 -z-10 rounded-3xl bg-gradient-to-b from-brand/20 to-transparent blur-2xl"
							/>
							<div className="rounded-2xl border bg-muted/40 p-1.5 shadow-2xl/10 sm:p-2">
								<Demo />
							</div>
						</div>
					</div>
				</section>

				{/* Use cases */}
				<section className="border-y bg-muted/30">
					<div
						className={cn(
							container,
							"flex flex-col items-center gap-5 py-10 sm:flex-row sm:justify-between",
						)}
					>
						<p className="text-muted-foreground text-sm">
							Charts made for the places you share them
						</p>
						<ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
							{useCases.map(({ icon: Icon, label }) => (
								<li
									key={label}
									className="flex items-center gap-2 font-medium text-muted-foreground"
								>
									<Icon className="size-4.5" />
									{label}
								</li>
							))}
						</ul>
					</div>
				</section>

				{/* Features */}
				<section id="features" className="scroll-mt-16 py-24 sm:py-32">
					<div className={container}>
						<SectionHeading
							label="Features"
							title="Everything you need to make a great chart"
							text="A focused editor that gets out of the way, with the details that make a chart look professional."
						/>
						<div className="mt-16 grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
							{features.map(({ icon: Icon, title, text }) => (
								<div
									key={title}
									className="flex flex-col gap-3 bg-background p-6"
								>
									<span className="flex size-10 items-center justify-center rounded-lg border bg-muted/50">
										<Icon className="size-5 text-brand" />
									</span>
									<h3 className="mt-2 font-medium">{title}</h3>
									<p className="text-pretty text-muted-foreground text-sm">
										{text}
									</p>
								</div>
							))}
						</div>
					</div>
				</section>

				{/* Product tour */}
				<section
					id="tour"
					className="scroll-mt-16 border-t bg-muted/30 py-24 sm:py-32"
				>
					<div className={container}>
						<SectionHeading
							label="Product tour"
							title="From raw numbers to a published chart"
							text="Four steps, one editor. Here is what each one gives you."
						/>
						<div className="mt-14">
							<FeatureTour />
						</div>
					</div>
				</section>

				{/* Chart types */}
				<section className="py-24 sm:py-32">
					<div className={container}>
						<SectionHeading
							label="Chart types"
							title="Five chart types, one set of data"
							text="Switch between them at any point. Your numbers and styling stay in place."
						/>
						<ul className="mt-16 grid gap-6 sm:grid-cols-6">
							{gallery.map(({ name, use, config }, i) => (
								<li
									key={name}
									className={i < 2 ? "sm:col-span-3" : "sm:col-span-2"}
								>
									<Link
										to="/editor"
										className="group block overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-lg/5 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
									>
										{/* White in both themes, like a chart's default background. */}
										<div className="border-b bg-white p-6">
											{shapes(config, i < 2 ? 520 : 340, 220, "h-auto w-full")}
										</div>
										<div className="flex items-center justify-between gap-4 p-5">
											<div>
												<h3 className="font-medium">{name} chart</h3>
												<p className="text-muted-foreground text-sm">{use}</p>
											</div>
											<ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
										</div>
									</Link>
								</li>
							))}
						</ul>
					</div>
				</section>

				{/* How it works */}
				<section
					id="how-it-works"
					className="scroll-mt-16 border-t bg-muted/30 py-24 sm:py-32"
				>
					<div className={container}>
						<SectionHeading
							label="How it works"
							title="Your first chart in under a minute"
						/>
						<ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
							<div
								aria-hidden
								className="absolute top-5 right-[16.67%] left-[16.67%] hidden h-px bg-border md:block"
							/>
							{steps.map(({ title, text }, i) => (
								<li
									key={title}
									className="relative flex flex-col items-center text-center"
								>
									<span className="flex size-10 items-center justify-center rounded-full border-2 border-brand bg-background font-semibold text-brand">
										{i + 1}
									</span>
									<h3 className="mt-5 font-medium text-lg">{title}</h3>
									<p className="mt-2 max-w-xs text-pretty text-muted-foreground">
										{text}
									</p>
								</li>
							))}
						</ol>
						<dl className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-4">
							{facts.map(({ value, label }) => (
								<div
									key={label}
									className="flex flex-col items-center gap-1 bg-background px-6 py-8"
								>
									<dt className="order-last text-muted-foreground text-sm">
										{label}
									</dt>
									<dd className="font-semibold text-4xl tabular-nums tracking-tight">
										{value}
									</dd>
								</div>
							))}
						</dl>
					</div>
				</section>

				{/* Open source */}
				<section
					id="open-source"
					className="scroll-mt-16 border-t bg-muted/30 py-24 sm:py-32"
				>
					<div
						className={cn(
							container,
							"grid items-center gap-12 lg:grid-cols-2 lg:gap-16",
						)}
					>
						<div>
							<p className={eyebrow}>Open source</p>
							<h2 className={cn(heading, "mt-3")}>
								Free to use. Yours to host.
							</h2>
							<p className={cn(lead, "mt-4")}>
								Plotkit is MIT licensed. Run it on your own server and keep
								every chart, and every view, on infrastructure you control.
							</p>
							<ul className="mt-6 flex flex-col gap-3">
								{selfHost.map((point) => (
									<li key={point} className="flex items-start gap-3 text-sm">
										<span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand/12 text-brand">
											<CheckIcon className="size-3" />
										</span>
										{point}
									</li>
								))}
							</ul>
							<div className="mt-8 flex flex-wrap gap-3">
								<Button
									size="lg"
									// biome-ignore lint/a11y/useAnchorContent: the Button children are the link content
									render={<a href={site.repo} target="_blank" rel="noopener" />}
								>
									<GithubIcon aria-hidden="true" />
									Star on GitHub
								</Button>
								<Button
									size="lg"
									variant="outline"
									render={
										// biome-ignore lint/a11y/useAnchorContent: the Button children are the link content
										<a
											href={site.selfHostGuide}
											target="_blank"
											rel="noopener"
										/>
									}
								>
									<BookOpenIcon />
									Self-hosting guide
								</Button>
							</div>
							{!isHosted && (
								<p className="mt-6 text-muted-foreground text-sm">
									Rather not run a server? Use the hosted version at{" "}
									<a
										className="font-medium text-foreground underline-offset-4 hover:underline"
										href={site.hostedUrl}
									>
										{new URL(site.hostedUrl).host}
									</a>
									.
								</p>
							)}
						</div>
						<Frame title="Terminal">
							<pre className="overflow-x-auto p-5 font-mono text-xs/loose sm:text-sm/loose">
								{commands.map((command) => {
									const [code, comment] = command.split("#");
									return (
										<div key={command}>
											<span className="select-none text-muted-foreground">
												${" "}
											</span>
											{code}
											{comment && (
												<span className="text-muted-foreground">
													#{comment}
												</span>
											)}
										</div>
									);
								})}
								<div className="mt-2 text-success-foreground">
									✓ Plotkit is running on http://localhost:3000
								</div>
							</pre>
						</Frame>
					</div>
				</section>

				{/* FAQ */}
				<section id="faq" className="scroll-mt-16 py-24 sm:py-32">
					<div
						className={cn(
							container,
							"grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-16",
						)}
					>
						<div>
							<p className={eyebrow}>FAQ</p>
							<h2 className={cn(heading, "mt-3")}>Common questions</h2>
							<p className={cn(lead, "mt-4")}>
								Can&apos;t find what you&apos;re looking for? Open the editor
								and try it: it&apos;s free and needs no account.
							</p>
						</div>
						<Accordion className="border-t">
							{questions.map(([question, answer]) => (
								<AccordionItem
									key={question}
									value={question}
									className="border-b"
								>
									<AccordionTrigger className="text-base">
										{question}
									</AccordionTrigger>
									<AccordionPanel>
										<p className="pb-4 text-pretty text-muted-foreground">
											{answer}
										</p>
									</AccordionPanel>
								</AccordionItem>
							))}
						</Accordion>
					</div>
				</section>

				{/* Final call to action */}
				<section className={cn(container, "pb-24 sm:pb-32")}>
					{/* Fixed colors: the brand orange needs dark text in both themes. */}
					<div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-16 text-center text-neutral-950 sm:px-16 sm:py-20">
						<div
							aria-hidden
							className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(0_0_0/0.12)_1px,transparent_1px)] bg-size-[20px_20px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
						/>
						<h2 className="relative mx-auto max-w-2xl text-balance font-semibold text-3xl tracking-tight sm:text-5xl">
							Your data is ready. Start the chart.
						</h2>
						<p className="relative mx-auto mt-4 max-w-xl text-lg text-neutral-950/72">
							Open the editor and make your first chart now. Sign up only when
							you want to save, publish or embed it.
						</p>
						<div className="relative mt-10 flex flex-wrap justify-center gap-3">
							<Button
								size="xl"
								className="border-neutral-950 bg-neutral-950 text-white hover:bg-neutral-800"
								render={<Link to="/editor" />}
							>
								Open the editor
								<ArrowRightIcon />
							</Button>
							<Button
								size="xl"
								variant="outline"
								className="border-neutral-950/24 bg-transparent text-neutral-950 hover:bg-neutral-950/8 dark:bg-transparent dark:hover:bg-neutral-950/8"
								// biome-ignore lint/a11y/useAnchorContent: the Button children are the link content
								render={<a href={site.repo} target="_blank" rel="noopener" />}
							>
								<GithubIcon aria-hidden="true" />
								Star on GitHub
							</Button>
						</div>
					</div>
				</section>
			</main>
			<LandingFooter signedIn={signedIn} registrationOpen={registrationOpen} />
		</>
	);
}
