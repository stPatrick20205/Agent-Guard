import { Router, type IRouter } from "express";
import { db, actionLogsTable } from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

router.get("/stats", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;

  const [{ total }] = await db
    .select({ total: count() })
    .from(actionLogsTable)
    .where(eq(actionLogsTable.workspaceId, workspaceId));

  const [{ allowed }] = await db
    .select({ allowed: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.decision, "allow")));

  const [{ blocked }] = await db
    .select({ blocked: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.decision, "block")));

  const [{ review }] = await db
    .select({ review: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.decision, "review")));

  const [{ promptInjectionWarnings }] = await db
    .select({ promptInjectionWarnings: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.promptInjectionDetected, true)));

  const recentActivity = await db
    .select()
    .from(actionLogsTable)
    .where(eq(actionLogsTable.workspaceId, workspaceId))
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(10);

  res.json({
    total: Number(total),
    allowed: Number(allowed),
    blocked: Number(blocked),
    review: Number(review),
    promptInjectionWarnings: Number(promptInjectionWarnings),
    recentActivity: recentActivity.map((l) => ({
      id: l.id,
      appName: l.appName,
      agentId: l.agentId,
      appUserId: l.appUserId,
      action: l.action,
      riskLevel: l.riskLevel,
      decision: l.decision,
      reason: l.reason,
      promptInjectionDetected: l.promptInjectionDetected,
      createdAt: l.createdAt,
    })),
  });
});

export default router;
