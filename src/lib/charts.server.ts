import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { charts } from "@/db/schema";
import { type Config, schema } from "./model";

/** Server-only chart storage. Every query is scoped to the owner. */
const owned = (owner: string, id: string) =>
	and(eq(charts.userId, owner), eq(charts.id, z.uuid().parse(id)));

export async function getChart(owner: string, id: string) {
	if (!z.uuid().safeParse(id).success) return;
	const [row] = await db.select().from(charts).where(owned(owner, id));
	if (row) return { ...row, config: schema.parse(row.config) };
}

export async function listCharts(owner: string) {
	return db
		.select({
			id: charts.id,
			title: charts.title,
			published: charts.published,
			type: charts.type,
			views: charts.views,
			updated: charts.updatedAt,
		})
		.from(charts)
		.where(eq(charts.userId, owner))
		.orderBy(desc(charts.updatedAt));
}

export async function store(
	userId: string,
	input: Config,
	id?: string,
	published?: boolean,
) {
	const config = schema.parse(input);
	const values = {
		userId,
		config,
		type: config.type,
		title: config.title,
		updatedAt: new Date(),
		published: z.boolean().optional().parse(published),
	};
	const fields = {
		id: charts.id,
		publicId: charts.publicId,
		published: charts.published,
	};
	const [row] = id
		? await db
				.update(charts)
				.set(values)
				.where(owned(userId, id))
				.returning(fields)
		: await db.insert(charts).values(values).returning(fields);
	if (!row) throw new Error("Not found");
	return row;
}

export async function remove(userId: string, id: string) {
	return db.delete(charts).where(owned(userId, id));
}
