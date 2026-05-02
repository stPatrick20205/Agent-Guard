import { Router, type IRouter } from "express";
import { db, workspacesTable, usersTable } from "@workspace/db";
import { UpdateSettingsBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

router.get("/settings", requireAuth, async (req, res): Promise<void> => {
  const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.id, req.session.workspaceId!));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!));

  if (!workspace || !user) {
    res.status(401).json({ error: "Session invalid" });
    return;
  }

  res.json({
    workspaceName: workspace.name,
    appName: workspace.appName,
    email: user.email,
    emailAlertsEnabled: workspace.emailAlertsEnabled,
    failOpenOnError: workspace.failOpenOnError,
  });
});

router.put("/settings", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { workspaceName, appName, emailAlertsEnabled, failOpenOnError } = parsed.data;

  const updateData: Partial<typeof workspacesTable.$inferInsert> = {};
  if (workspaceName != null) updateData.name = workspaceName;
  if (appName != null) updateData.appName = appName;
  if (emailAlertsEnabled != null) updateData.emailAlertsEnabled = emailAlertsEnabled;
  if (failOpenOnError != null) updateData.failOpenOnError = failOpenOnError;

  const [workspace] = await db
    .update(workspacesTable)
    .set(updateData)
    .where(eq(workspacesTable.id, req.session.workspaceId!))
    .returning();

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!));

  res.json({
    workspaceName: workspace.name,
    appName: workspace.appName,
    email: user.email,
    emailAlertsEnabled: workspace.emailAlertsEnabled,
    failOpenOnError: workspace.failOpenOnError,
  });
});

export default router;
