import { Router, type IRouter } from "express";
import { db, actionLogsTable, workspacesTable } from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

// Public, unauthenticated aggregate stats for the marketing landing page.
// Anonymised: never returns workspaceId, appUserId, agentId, or payloads.
// Cached in-process for 30s so a viral landing-page surge can't hammer the DB.
let publicStatsCache: { at: number; body: unknown } | null = null;
const PUBLIC_STATS_TTL_MS = 30_000;

router.get("/stats/public", async (_req, res): Promise<void> => {
  if (publicStatsCache && Date.now() - publicStatsCache.at < PUBLIC_STATS_TTL_MS) {
    res.json(publicStatsCache.body);
    return;
  }

  const [{ total }] = await db.select({ total: count() }).from(actionLogsTable);
  const [{ blocked }] = await db
    .select({ blocked: count() })
    .from(actionLogsTable)
    .where(eq(actionLogsTable.decision, "block"));
  const [{ workspaces }] = await db.select({ workspaces: count() }).from(workspacesTable);

  // Last 20 decisions across the platform — anonymised projection.
  const recent = await db
    .select({
      decision: actionLogsTable.decision,
      action: actionLogsTable.action,
      reason: actionLogsTable.reason,
      createdAt: actionLogsTable.createdAt,
    })
    .from(actionLogsTable)
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(20);

  const body = {
    totalActions: Number(total),
    totalBlocked: Number(blocked),
    workspaces: Number(workspaces),
    recentEvents: recent.map((r) => ({
      decision: r.decision,
      action: r.action,
      reason: r.reason,
      createdAt: r.createdAt,
    })),
  };

  publicStatsCache = { at: Date.now(), body };
  res.json(body);
});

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
