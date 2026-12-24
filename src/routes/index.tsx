import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { getAuthOptions } from "@/lib/auth.functions";
import { getViewer } from "@/lib/charts.functions";
import { seo, site } from "@/lib/seo";
import { useEffect } from "react";

const about = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: site.name,
  url: site.url,
  description: site.description,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  isAccessibleForFree: true,
  sameAs: [site.repo],
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "Bar, line, area, pie and donut charts",
    "CSV import",
    "PNG, JPEG, SVG and CSV export",
    "Embeddable live charts",
  ],
};

export const Route = createFileRoute("/")({
  // The editor used to live at "/?id=…"; keep those saved links working.
  validateSearch: z.object({
    id: z.string().optional(),
    preview: z.unknown().optional(),
  }),
  beforeLoad: ({ search }) => {
    if (search.id) {
      throw redirect({
        to: "/editor",
        search: { id: search.id, preview: search.preview ? true : undefined },
      });
    }
  },
  loader: async () => {
    const [viewer, { registrationOpen }] = await Promise.all([
      getViewer(),
      getAuthOptions(),
    ]);
    return { signedIn: Boolean(viewer), registrationOpen };
  },
  head: () => ({
    ...seo({ path: "/" }),
    scripts: [{ type: "application/ld+json", children: JSON.stringify(about) }],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const { signedIn } = Route.useLoaderData();

  useEffect(() => {
    navigate({
      to: signedIn ? "/dashboard" : "/login",
    });
  }, [signedIn]);

  return;
}
