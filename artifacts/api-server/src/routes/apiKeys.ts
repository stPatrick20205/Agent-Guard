import { Router, type IRouter } from "express";
import { db, apiKeysTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { generateApiKey } from "../lib/apiKeys";
import "../lib/sessionTypes";

const router: IRouter = Router();

router.get("/api-keys", requireAuth, async (req, res): Promise<void> => {
  const [key] = await db
    .select()
    .from(apiKeysTable)
    .where(eq(apiKeysTable.workspaceId, req.session.workspaceId!));

  if (!key) {
    res.status(404).json({ error: "No API key found" });
    return;
  }

  res.json({
    id: key.id,
    keyPreview: key.keyPreview,
    createdAt: key.createdAt,
    lastUsedAt: key.lastUsedAt,
    active: key.active,
  });
});

router.post("/api-keys/regenerate", requireAuth, async (req, res): Promise<void> => {
  const { fullKey, keyHash, keyPreview } = generateApiKey();
  const workspaceId = req.session.workspaceId!;

  await db.delete(apiKeysTable).where(eq(apiKeysTable.workspaceId, workspaceId));

  const [newKey] = await db
    .insert(apiKeysTable)
    .values({ workspaceId, keyHash, keyPreview, active: true })
    .returning();

  res.json({
    fullKey,
    apiKey: {
      id: newKey.id,
      keyPreview: newKey.keyPreview,
      createdAt: newKey.createdAt,
      lastUsedAt: newKey.lastUsedAt,
      active: newKey.active,
    },
  });
});

export default router;
