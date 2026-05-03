import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable, workspacesTable, rulesTable, apiKeysTable } from "@workspace/db";
import { logger } from "./logger";

const DEMO_EMAIL = "demo@agentguard.dev";
const DEMO_PASSWORD = "demopassword123";

/**
 * Idempotently ensure a public demo account exists with a known password.
 * Used so judges / first-time visitors can click "Try Demo" and be logged
 * straight in without creating an account. Safe to run on every server start
 * because all writes are guarded by existence checks.
 *
 * Set ENABLE_DEMO_USER=false to disable (e.g. on private deployments).
 */
export async function ensureDemoUser(): Promise<void> {
  if (process.env.ENABLE_DEMO_USER === "false") return;

  try {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    const existing = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, DEMO_EMAIL))
      .limit(1);

    const now = new Date();
    let userId: number;
    if (existing.length > 0) {
      userId = existing[0].id;
      // Reset password every boot so the public demo creds always work.
      // Force isAdmin:false — this account is publicly known, must NOT be admin.
      // Pre-verify email so the "Please confirm your email" modal does not nag judges.
      await db
        .update(usersTable)
        .set({ passwordHash, isAdmin: false, emailVerifiedAt: now })
        .where(eq(usersTable.id, userId));
      logger.info({ userId }, "[demo-bootstrap] Demo user password reset (pre-verified)");
    } else {
      const inserted = await db
        .insert(usersTable)
        .values({ email: DEMO_EMAIL, passwordHash, isAdmin: false, emailVerifiedAt: now })
        .returning({ id: usersTable.id });
      userId = inserted[0].id;
      logger.info({ userId }, "[demo-bootstrap] Demo user created (pre-verified)");
    }

    const ws = await db
      .select({ id: workspacesTable.id })
      .from(workspacesTable)
      .where(eq(workspacesTable.userId, userId))
      .limit(1);

    let workspaceId: number;
    if (ws.length > 0) {
      workspaceId = ws[0].id;
    } else {
      const inserted = await db
        .insert(workspacesTable)
        .values({ userId, name: "demo", appName: "AgentGuard Demo" })
        .returning({ id: workspacesTable.id });
      workspaceId = inserted[0].id;
      logger.info({ workspaceId }, "[demo-bootstrap] Demo workspace created");
    }

    const existingRules = await db
      .select({ id: rulesTable.id })
      .from(rulesTable)
      .where(eq(rulesTable.workspaceId, workspaceId))
      .limit(1);

    if (existingRules.length === 0) {
      await db.insert(rulesTable).values({ workspaceId });
      logger.info({ workspaceId }, "[demo-bootstrap] Demo rules created");
    }

    const existingKeys = await db
      .select({ id: apiKeysTable.id })
      .from(apiKeysTable)
      .where(eq(apiKeysTable.workspaceId, workspaceId))
      .limit(1);

    if (existingKeys.length === 0) {
      const placeholderKey = await bcrypt.hash("demo_placeholder_key", 10);
      await db.insert(apiKeysTable).values({
        workspaceId,
        keyHash: placeholderKey,
        keyPreview: "ag_live_••••••••••••••••demo",
        active: true,
      });
      logger.info({ workspaceId }, "[demo-bootstrap] Demo API key placeholder created");
    }
  } catch (err) {
    logger.error({ err }, "[demo-bootstrap] Failed to ensure demo user");
  }
}
