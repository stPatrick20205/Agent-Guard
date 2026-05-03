import { pgTable, serial, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const certificatesTable = pgTable(
  "certificates",
  {
    id: serial("id").primaryKey(),
    workspaceId: integer("workspace_id").notNull(),
    appId: integer("app_id"),
    uid: text("uid").notNull().unique(),
    appName: text("app_name").notNull(),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    // Per-app certs: at most one per (workspaceId, appId) when appId is set.
    workspaceAppUnique: uniqueIndex("certificates_workspace_app_idx")
      .on(t.workspaceId, t.appId)
      .where(sql`${t.appId} IS NOT NULL`),
    // Legacy/workspace-level cert: at most one per workspace when appId IS NULL
    // (Postgres treats multiple NULLs as distinct in a normal unique index, so
    //  we need a partial index to enforce this).
    workspaceLegacyUnique: uniqueIndex("certificates_workspace_legacy_idx")
      .on(t.workspaceId)
      .where(sql`${t.appId} IS NULL`),
  }),
);

export const insertCertificateSchema = createInsertSchema(certificatesTable).omit({ id: true, issuedAt: true });
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = typeof certificatesTable.$inferSelect;
