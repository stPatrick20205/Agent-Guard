import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, workspacesTable, rulesTable, apiKeysTable } from "@workspace/db";
import { SignupBody, LoginBody, ChangeEmailBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { generateApiKey } from "../lib/apiKeys";
import { mintAuthToken } from "../lib/authToken";
import { createAndSendVerificationEmail, consumeVerificationToken } from "../lib/emailVerification";
import { seedSampleWorkspaceData } from "../lib/seedSampleData";
import { logger } from "../lib/logger";
import "../lib/sessionTypes";

const RESEND_COOLDOWN_MS = 60 * 1000;
const lastResendAt = new Map<number, number>();

const router: IRouter = Router();

router.post("/auth/signup", async (req, res): Promise<void> => {
  const parsed = SignupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already taken" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({ email, passwordHash }).returning();

  const workspaceName = email.split("@")[0] ?? "My Workspace";
  const [workspace] = await db.insert(workspacesTable).values({
    userId: user.id,
    name: workspaceName,
    appName: null,
    emailAlertsEnabled: true,
    failOpenOnError: false,
  }).returning();

  await db.insert(rulesTable).values({
    workspaceId: workspace.id,
    blockUnknownDomains: true,
    blockBulkActions: true,
    blockCrossUserAccess: true,
    requireReviewHighRisk: true,
    detectPromptInjection: true,
    rateLimitActions: true,
    blockSensitiveExfiltration: true,
  });

  const { fullKey, keyHash, keyPreview } = generateApiKey();
  await db.insert(apiKeysTable).values({
    workspaceId: workspace.id,
    keyHash,
    keyPreview,
    active: true,
  });

  req.session.userId = user.id;
  req.session.workspaceId = workspace.id;

  // Seed the brand-new workspace with sample traffic so the dashboard isn't
  // empty on first sign-in. Awaited so the dashboard has data the moment
  // the redirect lands.
  await seedSampleWorkspaceData(workspace.id);

  // Fire-and-forget verification email — don't block signup if SMTP is slow.
  void createAndSendVerificationEmail(user.id, user.email, logger).catch((err) => {
    logger.error({ err, userId: user.id }, "[auth] Failed to send signup verification email");
  });

  res.status(201).json({
    user: { id: user.id, email: user.email, isAdmin: false, emailVerifiedAt: user.emailVerifiedAt, createdAt: user.createdAt },
    workspace: {
      id: workspace.id,
      name: workspace.name,
      appName: workspace.appName,
      emailAlertsEnabled: workspace.emailAlertsEnabled,
      failOpenOnError: workspace.failOpenOnError,
      createdAt: workspace.createdAt,
    },
    apiKey: fullKey,
    token: mintAuthToken(user.id, workspace.id),
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.userId, user.id));
  if (!workspace) {
    res.status(401).json({ error: "No workspace found" });
    return;
  }

  req.session.userId = user.id;
  req.session.workspaceId = workspace.id;

  res.json({
    user: { id: user.id, email: user.email, isAdmin: user.isAdmin, emailVerifiedAt: user.emailVerifiedAt, createdAt: user.createdAt },
    workspace: {
      id: workspace.id,
      name: workspace.name,
      appName: workspace.appName,
      emailAlertsEnabled: workspace.emailAlertsEnabled,
      failOpenOnError: workspace.failOpenOnError,
      createdAt: workspace.createdAt,
    },
    token: mintAuthToken(user.id, workspace.id),
  });
});

router.post("/auth/logout", (req, res): void => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.sendStatus(204);
  });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!));
  const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.id, req.session.workspaceId!));

  if (!user || !workspace) {
    res.status(401).json({ error: "Session invalid" });
    return;
  }

  res.json({
    user: { id: user.id, email: user.email, isAdmin: user.isAdmin, emailVerifiedAt: user.emailVerifiedAt, createdAt: user.createdAt },
    workspace: {
      id: workspace.id,
      name: workspace.name,
      appName: workspace.appName,
      emailAlertsEnabled: workspace.emailAlertsEnabled,
      failOpenOnError: workspace.failOpenOnError,
      createdAt: workspace.createdAt,
    },
  });
});

router.post("/auth/email/resend", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "Session invalid" });
    return;
  }

  if (user.emailVerifiedAt) {
    res.json({ sent: false, alreadyVerified: true, cooldownSecondsRemaining: 0 });
    return;
  }

  const last = lastResendAt.get(userId) ?? 0;
  const elapsed = Date.now() - last;
  if (elapsed < RESEND_COOLDOWN_MS) {
    const remaining = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
    res.status(429).json({ error: `Please wait ${remaining}s before requesting another email.` });
    return;
  }
  lastResendAt.set(userId, Date.now());

  try {
    await createAndSendVerificationEmail(user.id, user.email, logger);
    res.json({ sent: true, alreadyVerified: false, cooldownSecondsRemaining: 60 });
  } catch (err) {
    logger.error({ err, userId }, "[auth] resend verification email failed");
    res.status(500).json({ error: "Failed to send verification email" });
  }
});

const lastChangeAt = new Map<number, number>();

router.post("/auth/email/change", requireAuth, async (req, res): Promise<void> => {
  const parsed = ChangeEmailBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const userId = req.session.userId!;
  const newEmail = parsed.data.newEmail.trim().toLowerCase();

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "Session invalid" });
    return;
  }

  if (user.email === newEmail) {
    res.status(400).json({ error: "That's already your current email." });
    return;
  }

  const [conflict] = await db.select().from(usersTable).where(eq(usersTable.email, newEmail));
  if (conflict) {
    res.status(400).json({ error: "That email is already in use." });
    return;
  }

  const last = lastChangeAt.get(userId) ?? 0;
  const elapsed = Date.now() - last;
  if (elapsed < RESEND_COOLDOWN_MS) {
    const remaining = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
    res.status(429).json({ error: `Please wait ${remaining}s before requesting another change-email link.` });
    return;
  }
  lastChangeAt.set(userId, Date.now());

  try {
    await createAndSendVerificationEmail(user.id, newEmail, logger, { pendingEmail: newEmail });
    res.json({ sent: true, pendingEmail: newEmail, cooldownSecondsRemaining: 60 });
  } catch (err) {
    logger.error({ err, userId }, "[auth] change-email send failed");
    res.status(500).json({ error: "Failed to send verification email" });
  }
});

router.get("/auth/email/verify", async (req, res): Promise<void> => {
  const tokenRaw = req.query["token"];
  const token = typeof tokenRaw === "string" ? tokenRaw : "";
  const outcome = await consumeVerificationToken(token);
  res.json({ status: outcome.status, email: outcome.email });
});

export default router;
