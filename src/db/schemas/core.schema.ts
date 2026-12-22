import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema";

const times = () => ({
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp().defaultNow().notNull(),
});

const owner = () =>
  text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

export const charts = pgTable(
  "charts",
  {
    id: uuid().defaultRandom().primaryKey(),
    userId: owner(),
    publicId: uuid().defaultRandom().notNull().unique(),
    title: text().notNull(),
    type: text().notNull(),
    config: jsonb().notNull(),
    published: boolean().default(false).notNull(),
    views: integer().default(0).notNull(),
    ...times(),
  },
  (t) => [index().on(t.userId, t.updatedAt)],
);

export const views = pgTable(
  "views",
  {
    id: uuid().defaultRandom().primaryKey(),
    chartId: uuid()
      .notNull()
      .references(() => charts.id, { onDelete: "cascade" }),
    referrer: text(),
    viewedAt: timestamp().defaultNow().notNull(),
  },
  (t) => [index().on(t.chartId, t.viewedAt)],
);
