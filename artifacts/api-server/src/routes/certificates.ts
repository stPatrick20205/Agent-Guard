import { Router, type IRouter } from "express";
import { db, certificatesTable, usersTable, workspacesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

function formatCertificate(c: typeof certificatesTable.$inferSelect, opts?: { pendingVerification?: boolean }) {
  return {
    id: c.id,
    uid: c.uid,
    appName: c.appName,
    issuedAt: c.issuedAt,
    workspaceId: c.workspaceId,
    pendingVerification: opts?.pendingVerification ?? false,
  };
}

router.get("/certificates/me", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const userId = req.session.userId!;

  const [cert] = await db
    .select()
    .from(certificatesTable)
    .where(eq(certificatesTable.workspaceId, workspaceId));

  if (!cert) {
    res.status(404).json({
      error:
        "Certificate not yet issued — protect at least one allowed action through the firewall to earn yours",
    });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  res.json(formatCertificate(cert, { pendingVerification: !user?.emailVerifiedAt }));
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

  const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.id, cert.workspaceId));
  let pendingVerification = false;
  if (workspace) {
    const [owner] = await db.select().from(usersTable).where(eq(usersTable.id, workspace.userId));
    pendingVerification = !owner?.emailVerifiedAt;
  }
  res.json(formatCertificate(cert, { pendingVerification }));
});

export default router;
