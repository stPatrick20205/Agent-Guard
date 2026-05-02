import { db, certificatesTable, workspacesTable, apiKeysTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { Logger } from "pino";

/**
 * Issue a certificate for the workspace if it doesn't already have one,
 * provided the onboarding milestone is met:
 *   1. Workspace has at least one API key
 *   2. The triggering firewall decision was "allow"
 *
 * Safe to call repeatedly: it's a no-op when a certificate already exists
 * or when the prerequisites haven't been met.
 *
 * Returns the certificate row when one was newly issued, otherwise null.
 */
export async function ensureCertificate(
  workspaceId: number,
  triggeringDecision: "allow" | "block" | "review",
  logger?: Logger,
): Promise<typeof certificatesTable.$inferSelect | null> {
  if (triggeringDecision !== "allow") return null;

  const [existing] = await db
    .select()
    .from(certificatesTable)
    .where(eq(certificatesTable.workspaceId, workspaceId));
  if (existing) return null;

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

  try {
    const [issued] = await db
      .insert(certificatesTable)
      .values({
        workspaceId,
        uid: nanoid(16),
        appName: workspace.appName ?? workspace.name,
      })
      .returning();
    logger?.info({ workspaceId, uid: issued?.uid }, "[certificates] issued on first-allow milestone");
    return issued ?? null;
  } catch (err) {
    logger?.warn({ err, workspaceId }, "[certificates] failed to issue (likely race; existing cert)");
    return null;
  }
}
