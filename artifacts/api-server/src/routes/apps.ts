import { Router, type IRouter } from "express";
import { db, certificatesTable } from "@workspace/db";
import { and, eq, isNull } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { listAppsForWorkspace, getAppForWorkspace } from "../lib/apps";
import "../lib/sessionTypes";

const router: IRouter = Router();

function formatApp(
  app: Awaited<ReturnType<typeof listAppsForWorkspace>>[number],
  cert: typeof certificatesTable.$inferSelect | null,
) {
  const allowedActions = app.totalActions - app.blockedActions;
  const blockRate = app.totalActions > 0 ? app.blockedActions / app.totalActions : 0;
  return {
    id: app.id,
    name: app.name,
    category: app.category,
    status: app.status,
    totalActions: app.totalActions,
    blockedActions: app.blockedActions,
    allowedActions,
    blockRate: Number(blockRate.toFixed(4)),
    firstSeenAt: app.firstSeenAt,
    lastSeenAt: app.lastSeenAt,
    certificate: cert
      ? { uid: cert.uid, issuedAt: cert.issuedAt }
      : null,
  };
}

router.get("/apps", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const apps = await listAppsForWorkspace(workspaceId);

  // Fetch all certs for this workspace in one query, index by appId
  const certs = await db
    .select()
    .from(certificatesTable)
    .where(eq(certificatesTable.workspaceId, workspaceId));
  const certByAppId = new Map<number, typeof certificatesTable.$inferSelect>();
  for (const c of certs) {
    if (c.appId != null) certByAppId.set(c.appId, c);
  }

  res.json({
    apps: apps.map((a) => formatApp(a, certByAppId.get(a.id) ?? null)),
  });
});

router.get("/apps/:id", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid app id" });
    return;
  }
  const app = await getAppForWorkspace(id, workspaceId);
  if (!app) {
    res.status(404).json({ error: "App not found" });
    return;
  }
  const [cert] = await db
    .select()
    .from(certificatesTable)
    .where(and(eq(certificatesTable.workspaceId, workspaceId), eq(certificatesTable.appId, id)));
  res.json(formatApp(app, cert ?? null));
});

export default router;
