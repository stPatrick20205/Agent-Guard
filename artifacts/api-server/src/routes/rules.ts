import { Router, type IRouter } from "express";
import { db, rulesTable } from "@workspace/db";
import { UpdateRulesBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

function formatRules(r: typeof rulesTable.$inferSelect) {
  return {
    id: r.id,
    blockUnknownDomains: r.blockUnknownDomains,
    blockBulkActions: r.blockBulkActions,
    blockCrossUserAccess: r.blockCrossUserAccess,
    requireReviewHighRisk: r.requireReviewHighRisk,
    detectPromptInjection: r.detectPromptInjection,
    rateLimitActions: r.rateLimitActions,
    blockSensitiveExfiltration: r.blockSensitiveExfiltration,
    updatedAt: r.updatedAt,
  };
}

router.get("/rules", requireAuth, async (req, res): Promise<void> => {
  const [rules] = await db
    .select()
    .from(rulesTable)
    .where(eq(rulesTable.workspaceId, req.session.workspaceId!));

  if (!rules) {
    res.status(404).json({ error: "Rules not found" });
    return;
  }

  res.json(formatRules(rules));
});

router.put("/rules", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateRulesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(rulesTable)
    .set(parsed.data)
    .where(eq(rulesTable.workspaceId, req.session.workspaceId!))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Rules not found" });
    return;
  }

  res.json(formatRules(updated));
});

export default router;
