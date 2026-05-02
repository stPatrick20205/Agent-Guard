import { Router, type IRouter } from "express";
import { db, certificatesTable, workspacesTable, actionLogsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { nanoid } from "nanoid";
import "../lib/sessionTypes";

const router: IRouter = Router();

function formatCertificate(c: typeof certificatesTable.$inferSelect) {
  return {
    id: c.id,
    uid: c.uid,
    appName: c.appName,
    issuedAt: c.issuedAt,
    workspaceId: c.workspaceId,
  };
}

router.get("/certificates/me", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;

  const [cert] = await db
    .select()
    .from(certificatesTable)
    .where(eq(certificatesTable.workspaceId, workspaceId));

  if (!cert) {
    const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.id, workspaceId));
    const [{ total }] = await db.select({ total: count() }).from(actionLogsTable).where(eq(actionLogsTable.workspaceId, workspaceId));

    if (Number(total) >= 1 && workspace) {
      const appName = workspace.appName ?? workspace.name;
      const [issued] = await db.insert(certificatesTable).values({
        workspaceId,
        uid: nanoid(16),
        appName,
      }).returning();

      res.json(formatCertificate(issued));
      return;
    }

    res.status(404).json({ error: "Certificate not yet issued — run at least one action through the firewall" });
    return;
  }

  res.json(formatCertificate(cert));
});

router.get("/certificates/public/:uid", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.uid) ? req.params.uid[0] : req.params.uid;
  const uid = typeof raw === "string" ? raw : String(raw);

  const [cert] = await db
    .select()
    .from(certificatesTable)
    .where(eq(certificatesTable.uid, uid));

  if (!cert) {
    res.status(404).json({ error: "Certificate not found" });
    return;
  }

  res.json(formatCertificate(cert));
});

export default router;
