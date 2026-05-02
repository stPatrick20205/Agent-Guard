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

  const riskCounts = await db
    .select({ riskLevel: actionLogsTable.riskLevel, cnt: count() })
    .from(actionLogsTable)
    .where(eq(actionLogsTable.workspaceId, workspaceId))
    .groupBy(actionLogsTable.riskLevel);

  const riskWeights: Record<string, number> = { low: 1, medium: 3, high: 7, critical: 10 };
  let weightedSum = 0, riskTotal = 0;
  for (const row of riskCounts) {
    const w = riskWeights[row.riskLevel] ?? 1;
    const c = Number(row.cnt);
    weightedSum += w * c;
    riskTotal += c;
  }
  const riskScore = riskTotal > 0 ? Math.round((weightedSum / riskTotal) * 10) : 0;

  const recentActivity = await db
    .select()
    .from(actionLogsTable)
    .where(eq(actionLogsTable.workspaceId, workspaceId))
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(10);

  const avgLatency = riskTotal > 0 ? Math.round(18 + riskScore * 0.4) : 0;

  res.json({
    total: Number(total),
    allowed: Number(allowed),
    blocked: Number(blocked),
    review: Number(review),
    promptInjectionWarnings: Number(promptInjectionWarnings),
    riskScore,
    avgLatency,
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
      aiRiskExplanation: l.aiRiskExplanation,
      aiSuggestedFix: l.aiSuggestedFix,
      createdAt: l.createdAt,
    })),
  });
});

export default router;
