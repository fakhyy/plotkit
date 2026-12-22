import { TanStackDevtools } from "@tanstack/react-devtools";
import {
	createRootRouteWithContext,
	HeadContent,
	Link,
	ScriptOnce,
	Scripts,
	useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { ToastProvider } from "@/components/ui/toast";
import { seo, site } from "@/lib/seo";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import ThemerProvider from "../integrations/themer/provider";
import appCss from "../styles.css?url";

// Embeds take their colors from the chart, and a dark color scheme would make
// a transparent iframe opaque on a light host page, so they are left unthemed.
const THEME_INIT_SCRIPT =
	"(function(){try{if(location.pathname.indexOf('/embed/')===0)return;var stored=null;try{stored=window.localStorage.getItem('theme')}catch(e){}var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();";

import type { QueryClient } from "@tanstack/react-query";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	// Site-wide defaults; child routes override tags with the same name/property.
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ name: "theme-color", content: site.themeColor },
			{ name: "color-scheme", content: "light dark" },
			{ name: "application-name", content: site.name },
			{ name: "apple-mobile-web-app-title", content: site.name },
			...seo().meta,
		],
		links: [
			{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
			{ rel: "manifest", href: "/site.webmanifest" },
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
	notFoundComponent: NotFound,
});

function NotFound() {
	return (
		<main className="flex h-dvh">
			<Empty>
				<EmptyHeader>
					<EmptyTitle>Page not found</EmptyTitle>
					<EmptyDescription>
						The page you are looking for does not exist or has moved.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Button render={<Link to="/" />}>Go home</Button>
				</EmptyContent>
			</Empty>
		</main>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	const embed = useRouterState({
		select: (s) => s.location.pathname.startsWith("/embed/"),
	});
	const content = (
		<ToastProvider>
			{children}
			{!embed && (
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
						TanStackQueryDevtools,
					]}
				/>
			)}
		</ToastProvider>
	);
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<ScriptOnce>{THEME_INIT_SCRIPT}</ScriptOnce>
				<HeadContent />
			</head>
			<body>
				{embed ? content : <ThemerProvider>{content}</ThemerProvider>}
				<Scripts />
			</body>
		</html>
	);
}
