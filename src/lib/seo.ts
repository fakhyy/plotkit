import { env } from "@/lib/env";

/**
 * Site-wide SEO settings. Update the copy here; every route builds its tags
 * from this through `seo()`.
 */
export const site = {
	name: "Plotkit",
	title: "Plotkit — Free Online Chart Maker",
	description:
		"Make bar, line, area, pie and donut charts in your browser. Import a CSV, customize the design, export PNG or SVG, or embed a live chart on your website.",
	/** Absolute origin used for canonical URLs, Open Graph and the sitemap. */
	url: env.VITE_SITE_URL.replace(/\/+$/, ""),
	/** Source code on GitHub. */
	repo: "https://github.com/fakhyy/plotkit",
	/** Self-hosting instructions in the README. */
	selfHostGuide: "https://github.com/fakhyy/plotkit#self-hosting",
	/** The public instance run by the maintainer. */
	hostedUrl: "https://plotkit.fakhyy.com",
	locale: "en_US",
	themeColor: "#ff704e",
	/** Default social card image (public/og.png, 1200×630). */
	ogImage: {
		url: "/og.png",
		width: 1200,
		height: 630,
		type: "image/png",
		alt: "Plotkit, a free online chart maker",
	},
	twitterHandle: undefined as string | undefined,
} as const;

/** Public, indexable pages listed in the sitemap. */
// Published charts are left out: their owners shared a link, not a listing.
export const sitemapPaths = ["/", "/editor", "/login", "/sign-up"] as const;

export function absoluteUrl(path = "/"): string {
	if (/^https?:\/\//.test(path)) return path;
	return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

type SeoOptions = {
	/** Page title; the site name is appended ("Sign in · Plotkit"). */
	title?: string;
	description?: string;
	/** Path of the page, used for og:url / twitter:url and the canonical URL. */
	path?: string;
	/** Page-specific social image; defaults to `site.ogImage`. */
	image?: {
		url: string;
		alt: string;
		width?: number;
		height?: number;
		type?: string;
	};
	/** Keep the page out of search results (e.g. token or utility pages). */
	noindex?: boolean;
};

/** Builds the `meta` and `links` for a route's `head()`. */
export function seo({
	title,
	description = site.description,
	path,
	image = site.ogImage,
	noindex = false,
}: SeoOptions = {}) {
	const fullTitle = title ? `${title} · ${site.name}` : site.title;
	const url = path ? absoluteUrl(path) : undefined;
	const imageUrl = absoluteUrl(image.url);

	const meta = [
		{ title: fullTitle },
		{ name: "description", content: description },
		{
			name: "robots",
			content: noindex ? "noindex, nofollow" : "index, follow",
		},

		// Open Graph
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: site.name },
		{ property: "og:locale", content: site.locale },
		{ property: "og:title", content: fullTitle },
		{ property: "og:description", content: description },
		...(url ? [{ property: "og:url", content: url }] : []),
		{ property: "og:image", content: imageUrl },
		...(imageUrl.startsWith("https://")
			? [{ property: "og:image:secure_url", content: imageUrl }]
			: []),
		...(image.type ? [{ property: "og:image:type", content: image.type }] : []),
		...(image.width
			? [{ property: "og:image:width", content: String(image.width) }]
			: []),
		...(image.height
			? [{ property: "og:image:height", content: String(image.height) }]
			: []),
		{ property: "og:image:alt", content: image.alt },

		// Twitter / X
		{ name: "twitter:card", content: "summary_large_image" },
		{ name: "twitter:title", content: fullTitle },
		{ name: "twitter:description", content: description },
		...(url ? [{ name: "twitter:url", content: url }] : []),
		{ name: "twitter:image", content: imageUrl },
		{ name: "twitter:image:alt", content: image.alt },
		...(site.twitterHandle
			? [{ name: "twitter:site", content: site.twitterHandle }]
			: []),
	];

	const links = url && !noindex ? [{ rel: "canonical", href: url }] : [];

	return { meta, links };
}
