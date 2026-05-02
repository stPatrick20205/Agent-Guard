import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, workspacesTable, rulesTable, apiKeysTable } from "@workspace/db";
import { SignupBody, LoginBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { generateApiKey } from "../lib/apiKeys";
import { mintAuthToken } from "../lib/authToken";
import "../lib/sessionTypes";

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

  res.status(201).json({
    user: { id: user.id, email: user.email, isAdmin: false, createdAt: user.createdAt },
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
    user: { id: user.id, email: user.email, isAdmin: user.isAdmin, createdAt: user.createdAt },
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
    user: { id: user.id, email: user.email, isAdmin: user.isAdmin, createdAt: user.createdAt },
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

export default router;
