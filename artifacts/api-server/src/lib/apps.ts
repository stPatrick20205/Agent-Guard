import { db, appsTable } from "@workspace/db";
import { and, eq, sql } from "drizzle-orm";
import type { Logger } from "pino";

/**
 * Upsert an app row for the given workspace+name on every firewall call.
 * Creates the app on first sight, otherwise updates lastSeenAt and counters.
 *
 * Returns the app row, or null if no name was provided.
 *
 * Safe to call on every firewall request — uses a single ON CONFLICT upsert.
 */
export async function upsertApp(params: {
  workspaceId: number;
  name: string | null | undefined;
  decision: "allow" | "block" | "review";
  logger?: Logger;
}): Promise<typeof appsTable.$inferSelect | null> {
  const { workspaceId, name, decision, logger } = params;
  const trimmed = (name ?? "").trim();
  if (!trimmed) return null;

  const blockedDelta = decision === "block" ? 1 : 0;

  try {
    const [row] = await db
      .insert(appsTable)
      .values({
        workspaceId,
        name: trimmed,
        totalActions: 1,
        blockedActions: blockedDelta,
      })
      .onConflictDoUpdate({
        target: [appsTable.workspaceId, appsTable.name],
        set: {
          lastSeenAt: new Date(),
          totalActions: sql`${appsTable.totalActions} + 1`,
          blockedActions: sql`${appsTable.blockedActions} + ${blockedDelta}`,
        },
      })
      .returning();
    return row ?? null;
  } catch (err) {
    logger?.warn({ err, workspaceId, name: trimmed }, "[apps] upsert failed");
    return null;
  }
}

/**
 * List all apps for a workspace, ordered by most-recently-active first.
 */
export async function listAppsForWorkspace(workspaceId: number) {
  return db
    .select()
    .from(appsTable)
    .where(eq(appsTable.workspaceId, workspaceId))
    .orderBy(sql`${appsTable.lastSeenAt} desc`);
}

/**
 * Get a single app by id, scoped to a workspace.
 */
export async function getAppForWorkspace(appId: number, workspaceId: number) {
  const [row] = await db
    .select()
    .from(appsTable)
    .where(and(eq(appsTable.id, appId), eq(appsTable.workspaceId, workspaceId)));
  return row ?? null;
}
