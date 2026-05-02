import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rateLimitBucketsTable = pgTable("rate_limit_buckets", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull(),
  count: integer("count").notNull().default(0),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRateLimitBucketSchema = createInsertSchema(rateLimitBucketsTable).omit({ id: true });
export type InsertRateLimitBucket = z.infer<typeof insertRateLimitBucketSchema>;
export type RateLimitBucket = typeof rateLimitBucketsTable.$inferSelect;
