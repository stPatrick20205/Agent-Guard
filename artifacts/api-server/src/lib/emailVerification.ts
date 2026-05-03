import crypto from "crypto";
import { db, emailVerificationTokensTable, usersTable } from "@workspace/db";
import { and, eq, isNull, lt } from "drizzle-orm";
import type { Logger } from "pino";
import { sendVerificationEmail } from "./email";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const CLEANUP_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function getPublicAppBaseUrl(): string | null {
  const explicit = process.env["PUBLIC_APP_URL"];
  const replitDomain = process.env["REPLIT_DEV_DOMAIN"];
  const base = explicit?.replace(/\/+$/, "") ?? (replitDomain ? `https://${replitDomain}` : null);
  return base;
}

export async function createAndSendVerificationEmail(
  userId: number,
  email: string,
  logger: Logger,
): Promise<{ sent: boolean }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + TOKEN_TTL_MS);

  await db.transaction(async (tx) => {
    await tx
      .update(emailVerificationTokensTable)
      .set({ consumedAt: now })
      .where(
        and(
          eq(emailVerificationTokensTable.userId, userId),
          isNull(emailVerificationTokensTable.consumedAt),
        ),
      );
    await tx.insert(emailVerificationTokensTable).values({
      userId,
      tokenHash,
      expiresAt,
    });
  });

  const base = getPublicAppBaseUrl();
  const link = base ? `${base}/verify-email/${token}` : `/verify-email/${token}`;

  await sendVerificationEmail({ to: email, link, logger });
  return { sent: true };
}

export type VerificationOutcome =
  | { status: "verified"; email: string }
  | { status: "already_verified"; email: string }
  | { status: "expired"; email: string | null }
  | { status: "invalid"; email: null };

export async function consumeVerificationToken(token: string): Promise<VerificationOutcome> {
  if (!token || typeof token !== "string") return { status: "invalid", email: null };
  const tokenHash = hashToken(token);

  const [row] = await db
    .select()
    .from(emailVerificationTokensTable)
    .where(eq(emailVerificationTokensTable.tokenHash, tokenHash));

  if (!row) return { status: "invalid", email: null };

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, row.userId));
  if (!user) return { status: "invalid", email: null };

  if (user.emailVerifiedAt) {
    return { status: "already_verified", email: user.email };
  }

  if (row.consumedAt || row.expiresAt.getTime() < Date.now()) {
    return { status: "expired", email: user.email };
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(usersTable)
      .set({ emailVerifiedAt: now })
      .where(eq(usersTable.id, user.id));
    await tx
      .update(emailVerificationTokensTable)
      .set({ consumedAt: now })
      .where(eq(emailVerificationTokensTable.id, row.id));
  });

  return { status: "verified", email: user.email };
}

export async function cleanupOldVerificationTokens(logger: Logger): Promise<number> {
  const cutoff = new Date(Date.now() - CLEANUP_AGE_MS);
  const deleted = await db
    .delete(emailVerificationTokensTable)
    .where(lt(emailVerificationTokensTable.createdAt, cutoff))
    .returning({ id: emailVerificationTokensTable.id });
  if (deleted.length > 0) {
    logger.info({ deleted: deleted.length }, "Cleaned up old email verification tokens");
  }
  return deleted.length;
}

let cleanupTimer: NodeJS.Timeout | null = null;

export function startVerificationTokenCleanup(logger: Logger): void {
  if (cleanupTimer) return;
  void cleanupOldVerificationTokens(logger).catch((err) => {
    logger.error({ err }, "Failed to clean up email verification tokens");
  });
  cleanupTimer = setInterval(() => {
    void cleanupOldVerificationTokens(logger).catch((err) => {
      logger.error({ err }, "Failed to clean up email verification tokens");
    });
  }, CLEANUP_INTERVAL_MS);
  if (typeof cleanupTimer.unref === "function") cleanupTimer.unref();
}
