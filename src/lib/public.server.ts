import { notFound } from "@tanstack/react-router";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { charts, views } from "@/db/schema";
import { schema } from "./model";

/** Reads a published chart without counting a view. */
export async function published(id: string) {
	if (!z.uuid().safeParse(id).success) return;
	const [row] = await db
		.select({ config: charts.config })
		.from(charts)
		.where(and(eq(charts.publicId, id), eq(charts.published, true)));
	return schema.safeParse(row?.config).data;
}

// A small in-memory, per-instance rate limiter (one-minute windows).
const hits = new Map<string, { until: number; count: number }>();
function allow(key: string, max: number) {
	const now = Date.now();
	let bucket = hits.get(key);
	if (!bucket || bucket.until < now) {
		if (hits.size >= 20000) {
			for (const [k, v] of hits) if (v.until < now) hits.delete(k);
			if (hits.size >= 20000) return false;
		}
		bucket = { until: now + 60000, count: 0 };
		hits.set(key, bucket);
	}
	return ++bucket.count <= max;
}

/** Rate-limits the current request; answers 404 when over the limit. */
export function limit(scope: string, max: number) {
	const ip =
		getRequestHeader("x-real-ip") ||
		getRequestIP({ xForwardedFor: true }) ||
		"local";
	if (!allow(scope + ip, max)) throw notFound();
	return ip;
}

/** Reads a published chart for a visitor and counts the view. */
export async function publicChart(id: string) {
	const ip = limit("", 240);
	const config = await published(id);
	if (!config) throw notFound();
	const agent = getRequestHeader("user-agent")?.slice(0, 100);
	// One view per visitor, chart and browser a minute.
	if (allow(`${ip}:${id}:${agent}`, 1)) {
		const ref = getRequestHeader("referer");
		const referrer =
			ref && URL.canParse(ref) ? new URL(ref).hostname.slice(0, 253) : null;
		try {
			await db.transaction(async (tx) => {
				const [item] = await tx
					.update(charts)
					.set({ views: sql`${charts.views}+1` })
					.where(and(eq(charts.publicId, id), eq(charts.published, true)))
					.returning({ id: charts.id });
				if (item) await tx.insert(views).values({ chartId: item.id, referrer });
			});
		} catch {
			console.warn("Chart view tracking failed");
		}
	}
	return config;
}
