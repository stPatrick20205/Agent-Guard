import { pgTable, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rulesTable = pgTable("rules", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull().unique(),
  blockUnknownDomains: boolean("block_unknown_domains").notNull().default(true),
  blockBulkActions: boolean("block_bulk_actions").notNull().default(true),
  blockCrossUserAccess: boolean("block_cross_user_access").notNull().default(true),
  requireReviewHighRisk: boolean("require_review_high_risk").notNull().default(true),
  detectPromptInjection: boolean("detect_prompt_injection").notNull().default(true),
  rateLimitActions: boolean("rate_limit_actions").notNull().default(true),
  blockSensitiveExfiltration: boolean("block_sensitive_exfiltration").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRulesSchema = createInsertSchema(rulesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRules = z.infer<typeof insertRulesSchema>;
export type Rules = typeof rulesTable.$inferSelect;
