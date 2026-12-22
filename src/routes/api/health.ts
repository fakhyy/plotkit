import { createFileRoute } from "@tanstack/react-router";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Liveness check for load balancers: verifies the database answers. */
export const Route = createFileRoute("/api/health")({
	server: {
		handlers: {
			GET: async () => {
				try {
					await db.execute(sql`select 1`);
					return Response.json({ ok: true });
				} catch {
					return Response.json({ ok: false }, { status: 500 });
				}
			},
		},
	},
});
