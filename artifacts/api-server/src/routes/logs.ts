import { Router, type IRouter } from "express";
import { db, actionLogsTable } from "@workspace/db";
import { GetLogsQueryParams } from "@workspace/api-zod";
import { eq, and, desc, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { subscribeLogs } from "../lib/eventBus";
import "../lib/sessionTypes";

const router: IRouter = Router();

function serialiseLog(l: typeof actionLogsTable.$inferSelect) {
  return {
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
  };
}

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
    logs: logs.map(serialiseLog),
    total: Number(total),
    page: page ?? 1,
    limit: pageLimit,
  });
});

router.get("/logs/stream", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  // Initial hello so the client confirms the stream is open
  res.write(`event: hello\ndata: ${JSON.stringify({ workspaceId, ts: Date.now() })}\n\n`);

  const unsubscribe = subscribeLogs(workspaceId, (log) => {
    try {
      res.write(`event: log\ndata: ${JSON.stringify(log)}\n\n`);
    } catch {
      // socket closed; cleanup happens via 'close' handler below
    }
  });

  // Heartbeat every 25s — keeps proxies/intermediaries from idling out
  const heartbeat = setInterval(() => {
    try {
      res.write(`event: ping\ndata: ${Date.now()}\n\n`);
    } catch {
      // ignored
    }
  }, 25000);

  const cleanup = () => {
    clearInterval(heartbeat);
    unsubscribe();
    try { res.end(); } catch { /* ignored */ }
  };

  req.on("close", cleanup);
  req.on("error", cleanup);
});

router.get("/logs/:id", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(404).json({ error: "Log not found" });
    return;
  }

  const [log] = await db
    .select()
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.id, id), eq(actionLogsTable.workspaceId, workspaceId)));

  if (!log) {
    res.status(404).json({ error: "Log not found" });
    return;
  }

  res.json(serialiseLog(log));
});

export default router;
