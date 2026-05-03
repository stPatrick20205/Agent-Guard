import { pgTable, serial, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const appsTable = pgTable(
  "apps",
  {
    id: serial("id").primaryKey(),
    workspaceId: integer("workspace_id").notNull(),
    name: text("name").notNull(),
    category: text("category"),
    status: text("status").notNull().default("active"),
    totalActions: integer("total_actions").notNull().default(0),
    blockedActions: integer("blocked_actions").notNull().default(0),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    workspaceNameUnique: uniqueIndex("apps_workspace_name_idx").on(t.workspaceId, t.name),
  }),
);

export const insertAppSchema = createInsertSchema(appsTable).omit({
  id: true,
  firstSeenAt: true,
  lastSeenAt: true,
  totalActions: true,
  blockedActions: true,
});
export type InsertApp = z.infer<typeof insertAppSchema>;
export type App = typeof appsTable.$inferSelect;
