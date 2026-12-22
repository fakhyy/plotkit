import { notFound, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getChart, listCharts, remove, store } from "./charts.server";
import { sample, schema } from "./model";
import { publicChart } from "./public.server";
import { isRegistrationOpen } from "./registration.server";
import { currentUser, requireUserId } from "./session.server";

/**
 * Server functions are public RPC endpoints, so each one checks the session
 * itself rather than relying on route guards.
 */

/** The signed-in user's display name, or null for guests. */
export const getViewer = createServerFn({ method: "GET" }).handler(async () => {
	const user = await currentUser();
	return user ? { name: user.name, email: user.email } : null;
});

/** Everything the editor needs: a saved chart, or a fresh sample for guests. */
export const getEditorData = createServerFn({ method: "GET" })
	.validator(
		z.object({ id: z.string().optional(), preview: z.boolean().optional() }),
	)
	.handler(async ({ data: { id, preview } }) => {
		const user = await currentUser();
		if (id && !user) {
			throw redirect({
				to: "/login",
				search: {
					redirect: `/editor?${new URLSearchParams(preview ? { id, preview: "1" } : { id })}`,
				},
			});
		}
		const row = user && id ? await getChart(user.id, id) : undefined;
		return {
			name: user?.name,
			// Guests only: decides whether the sign-in dialog offers sign-up.
			registrationOpen: user ? false : await isRegistrationOpen(),
			missing: Boolean(id && !row),
			initial: row?.config ?? sample(),
			record: row
				? { id: row.id, published: row.published, publicId: row.publicId }
				: undefined,
		};
	});

/** The signed-in user's charts, newest first. */
export const getMyCharts = createServerFn({ method: "GET" }).handler(
	async () => {
		const user = await currentUser();
		if (!user) {
			throw redirect({ to: "/login", search: { redirect: "/dashboard" } });
		}
		return listCharts(user.id);
	},
);

/** Creates or updates a chart, optionally (un)publishing it. */
export const saveChart = createServerFn({ method: "POST" })
	.validator(
		z.object({
			config: schema,
			id: z.uuid().optional(),
			publish: z.boolean().optional(),
		}),
	)
	.handler(async ({ data }) =>
		store(await requireUserId(), data.config, data.id, data.publish),
	);

/** Dashboard actions on one of the user's charts. */
export const manageChart = createServerFn({ method: "POST" })
	.validator(
		z.object({
			id: z.uuid(),
			action: z.enum(["Duplicate", "Delete", "Publish", "Unpublish"]),
		}),
	)
	.handler(async ({ data: { id, action } }) => {
		const userId = await requireUserId();
		const row = await getChart(userId, id);
		if (!row) throw new Error("Chart not found");
		if (action === "Delete") {
			await remove(userId, id);
			return null;
		}
		if (action === "Duplicate") {
			return store(userId, {
				...row.config,
				title: `${row.title.slice(0, 93)} (copy)`,
			});
		}
		return store(userId, row.config, id, action === "Publish");
	});

/** A published chart for its public page or embed; counts the view. */
export const getPublicChart = createServerFn({ method: "GET" })
	.validator(z.object({ id: z.string() }))
	.handler(async ({ data: { id } }) => {
		const config = await publicChart(id);
		if (!config) throw notFound();
		return config;
	});
