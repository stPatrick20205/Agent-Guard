import { pgTable, serial, text, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const actionLogsTable = pgTable("action_logs", {
  id: serial("id").primaryKey(),
  workspaceId: integer("workspace_id").notNull(),
  apiKeyId: integer("api_key_id"),
  appName: text("app_name"),
  agentId: text("agent_id"),
  appUserId: text("app_user_id"),
  action: text("action").notNull(),
  payloadJson: jsonb("payload_json"),
  riskLevel: text("risk_level").notNull(),
  decision: text("decision").notNull(),
  reason: text("reason").notNull(),
  promptInjectionDetected: boolean("prompt_injection_detected").notNull().default(false),
  aiRiskExplanation: text("ai_risk_explanation"),
  aiSuggestedFix: text("ai_suggested_fix"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertActionLogSchema = createInsertSchema(actionLogsTable).omit({ id: true, createdAt: true });
export type InsertActionLog = z.infer<typeof insertActionLogSchema>;
export type ActionLog = typeof actionLogsTable.$inferSelect;
