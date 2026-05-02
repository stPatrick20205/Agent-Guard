import { Router, type IRouter } from "express";
import { db, actionLogsTable } from "@workspace/db";
import { GetLogsQueryParams } from "@workspace/api-zod";
import { eq, and, desc, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

router.get("/logs", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetLogsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { decision, riskLevel, action, page, limit } = parsed.data;
  const workspaceId = req.session.workspaceId!;
  const offset = ((page ?? 1) - 1) * (limit ?? 50);
  const pageLimit = limit ?? 50;

  const conditions = [eq(actionLogsTable.workspaceId, workspaceId)];
  if (decision) conditions.push(eq(actionLogsTable.decision, decision));
  if (riskLevel) conditions.push(eq(actionLogsTable.riskLevel, riskLevel));
  if (action) conditions.push(eq(actionLogsTable.action, action));

  const where = conditions.length > 1 ? and(...conditions) : conditions[0];

  const [{ total }] = await db
    .select({ total: count() })
    .from(actionLogsTable)
    .where(where);

  const logs = await db
    .select()
    .from(actionLogsTable)
    .where(where)
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(pageLimit)
    .offset(offset);

  res.json({
    logs: logs.map((l) => ({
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
    total: Number(total),
    page: page ?? 1,
    limit: pageLimit,
  });
});

export default router;
