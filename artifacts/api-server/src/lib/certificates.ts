import { db, certificatesTable, workspacesTable, apiKeysTable } from "@workspace/db";
import { and, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { Logger } from "pino";

/**
 * Issue a certificate for the (workspace, app) pair if one doesn't already exist,
 * provided the onboarding milestone is met:
 *   1. Workspace has at least one API key
 *   2. The triggering firewall decision was "allow"
 *
 * Per-app certificate (one cert per app). When `appId` is null, falls back to a
 * workspace-level cert (legacy behavior, useful for SDK calls without an appName).
 *
 * Safe to call repeatedly: no-op when a matching certificate already exists.
 *
 * Returns the certificate row when one was newly issued, otherwise null.
 */
export async function ensureCertificate(
  workspaceId: number,
  triggeringDecision: "allow" | "block" | "review",
  options?: { appId?: number | null; appName?: string | null; logger?: Logger },
): Promise<typeof certificatesTable.$inferSelect | null> {
  if (triggeringDecision !== "allow") return null;
  const logger = options?.logger;
  const appId = options?.appId ?? null;

  // Check if this (workspace, appId) pair already has a cert
  const existing = await db
    .select()
    .from(certificatesTable)
    .where(
      and(
        eq(certificatesTable.workspaceId, workspaceId),
        appId == null
          ? isNull(certificatesTable.appId)
          : eq(certificatesTable.appId, appId),
      ),
    );
  if (existing.length > 0) return null;

  const [hasKey] = await db
    .select({ id: apiKeysTable.id })
    .from(apiKeysTable)
    .where(eq(apiKeysTable.workspaceId, workspaceId))
    .limit(1);
  if (!hasKey) return null;

  const [workspace] = await db
    .select()
    .from(workspacesTable)
    .where(eq(workspacesTable.id, workspaceId));
  if (!workspace) return null;

  const certAppName =
    options?.appName?.trim() || workspace.appName || workspace.name;

  try {
    const [issued] = await db
      .insert(certificatesTable)
      .values({
        workspaceId,
        appId,
        uid: nanoid(16),
        appName: certAppName,
      })
      .returning();
    logger?.info(
      { workspaceId, appId, uid: issued?.uid },
      "[certificates] issued on first-allow milestone",
    );
    return issued ?? null;
  } catch (err) {
    logger?.warn(
      { err, workspaceId, appId },
      "[certificates] failed to issue (likely race; existing cert)",
    );
    return null;
  }
}
