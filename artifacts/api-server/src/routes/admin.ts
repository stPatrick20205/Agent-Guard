import { Router, type IRouter } from "express";
import {
  db,
  usersTable,
  workspacesTable,
  actionLogsTable,
  apiKeysTable,
} from "@workspace/db";
import { count, desc, eq, gt, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import "../lib/sessionTypes";

const router: IRouter = Router();

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const now = Date.now();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const hourAgo = new Date(now - 60 * 60 * 1000);

  const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(usersTable);
  const [{ totalWorkspaces }] = await db.select({ totalWorkspaces: count() }).from(workspacesTable);

  const [{ signupsToday }] = await db
    .select({ signupsToday: count() })
    .from(usersTable)
    .where(gt(usersTable.createdAt, dayAgo));

  const [{ signupsThisWeek }] = await db
    .select({ signupsThisWeek: count() })
    .from(usersTable)
    .where(gt(usersTable.createdAt, weekAgo));

  const [{ totalCalls }] = await db.select({ totalCalls: count() }).from(actionLogsTable);
  const [{ callsToday }] = await db
    .select({ callsToday: count() })
    .from(actionLogsTable)
    .where(gt(actionLogsTable.createdAt, dayAgo));
  const [{ callsLastHour }] = await db
    .select({ callsLastHour: count() })
    .from(actionLogsTable)
    .where(gt(actionLogsTable.createdAt, hourAgo));

  const [{ totalBlocks }] = await db
    .select({ totalBlocks: count() })
    .from(actionLogsTable)
    .where(eq(actionLogsTable.decision, "block"));

  const [{ totalInjections }] = await db
    .select({ totalInjections: count() })
    .from(actionLogsTable)
    .where(eq(actionLogsTable.promptInjectionDetected, true));

  // Active workspaces = made at least one firewall call in the last 7 days
  const activeRows = await db
    .selectDistinct({ workspaceId: actionLogsTable.workspaceId })
    .from(actionLogsTable)
    .where(gt(actionLogsTable.createdAt, weekAgo));
  const activeWorkspaces = activeRows.length;

  res.json({
    totalUsers: Number(totalUsers),
    totalWorkspaces: Number(totalWorkspaces),
    activeWorkspaces,
    signupsToday: Number(signupsToday),
    signupsThisWeek: Number(signupsThisWeek),
    totalCalls: Number(totalCalls),
    callsToday: Number(callsToday),
    callsLastHour: Number(callsLastHour),
    totalBlocks: Number(totalBlocks),
    totalInjections: Number(totalInjections),
  });
});

router.get("/admin/recent-events", requireAdmin, async (_req, res): Promise<void> => {
  const recentSignups = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt))
    .limit(10);

  const recentBlocks = await db
    .select({
      id: actionLogsTable.id,
      workspaceId: actionLogsTable.workspaceId,
      action: actionLogsTable.action,
      reason: actionLogsTable.reason,
      riskLevel: actionLogsTable.riskLevel,
      decision: actionLogsTable.decision,
      promptInjectionDetected: actionLogsTable.promptInjectionDetected,
      createdAt: actionLogsTable.createdAt,
      workspaceName: workspacesTable.name,
      appName: actionLogsTable.appName,
    })
    .from(actionLogsTable)
    .leftJoin(workspacesTable, eq(actionLogsTable.workspaceId, workspacesTable.id))
    .where(eq(actionLogsTable.decision, "block"))
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(15);

  const recentCalls = await db
    .select({
      id: actionLogsTable.id,
      workspaceId: actionLogsTable.workspaceId,
      action: actionLogsTable.action,
      decision: actionLogsTable.decision,
      riskLevel: actionLogsTable.riskLevel,
      createdAt: actionLogsTable.createdAt,
      workspaceName: workspacesTable.name,
    })
    .from(actionLogsTable)
    .leftJoin(workspacesTable, eq(actionLogsTable.workspaceId, workspacesTable.id))
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(20);

  res.json({
    recentSignups: recentSignups.map((s) => ({
      id: s.id,
      email: s.email,
      createdAt: s.createdAt,
    })),
    recentBlocks: recentBlocks.map((b) => ({
      id: b.id,
      workspaceId: b.workspaceId,
      workspaceName: b.workspaceName ?? "(deleted)",
      appName: b.appName,
      action: b.action,
      reason: b.reason,
      riskLevel: b.riskLevel,
      decision: b.decision,
      promptInjectionDetected: b.promptInjectionDetected,
      createdAt: b.createdAt,
    })),
    recentCalls: recentCalls.map((c) => ({
      id: c.id,
      workspaceId: c.workspaceId,
      workspaceName: c.workspaceName ?? "(deleted)",
      action: c.action,
      decision: c.decision,
      riskLevel: c.riskLevel,
      createdAt: c.createdAt,
    })),
  });
});

router.get("/admin/workspaces", requireAdmin, async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      workspaceId: workspacesTable.id,
      workspaceName: workspacesTable.name,
      appName: workspacesTable.appName,
      createdAt: workspacesTable.createdAt,
      userId: usersTable.id,
      email: usersTable.email,
      isAdmin: usersTable.isAdmin,
      totalCalls: sql<number>`count(${actionLogsTable.id})`.as("total_calls"),
      blockedCalls: sql<number>`sum(case when ${actionLogsTable.decision} = 'block' then 1 else 0 end)`.as("blocked_calls"),
      lastActivityAt: sql<Date | null>`max(${actionLogsTable.createdAt})`.as("last_activity_at"),
    })
    .from(workspacesTable)
    .leftJoin(usersTable, eq(workspacesTable.userId, usersTable.id))
    .leftJoin(actionLogsTable, eq(actionLogsTable.workspaceId, workspacesTable.id))
    .groupBy(workspacesTable.id, usersTable.id)
    .orderBy(desc(sql`count(${actionLogsTable.id})`))
    .limit(100);

  res.json({
    workspaces: rows.map((r) => ({
      workspaceId: r.workspaceId,
      workspaceName: r.workspaceName,
      appName: r.appName,
      ownerEmail: r.email ?? "(unknown)",
      isAdmin: r.isAdmin ?? false,
      totalCalls: Number(r.totalCalls ?? 0),
      blockedCalls: Number(r.blockedCalls ?? 0),
      lastActivityAt: r.lastActivityAt,
      createdAt: r.createdAt,
    })),
  });
});

export default router;
