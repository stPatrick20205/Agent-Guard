import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function generateApiKey() {
  const random = nanoid(24);
  const fullKey = `ag_live_${random}`;
  const keyHash = bcrypt.hashSync(fullKey, 10);
  const keyPreview = `ag_live_${"•".repeat(16)}${random.slice(-4)}`;
  return { fullKey, keyHash, keyPreview };
}

async function seed() {
  const client = await pool.connect();

  try {
    const DEMO_EMAIL = "demo@agentguard.dev";
    const DEMO_PASSWORD = "demopassword123";

    let userId: number;

    const existingUser = await client.query<{ id: number }>(
      "SELECT id FROM users WHERE email = $1",
      [DEMO_EMAIL]
    );

    if (existingUser.rows.length > 0) {
      userId = existingUser.rows[0].id;
      const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
      await client.query("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, userId]);
      console.log(`Updated demo user password (id=${userId})`);
    } else {
      const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
      const userResult = await client.query<{ id: number }>(
        "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id",
        [DEMO_EMAIL, passwordHash]
      );
      userId = userResult.rows[0].id;
      console.log(`Created demo user (id=${userId})`);
    }

    let workspaceId: number;

    const existingWs = await client.query<{ id: number }>(
      "SELECT id FROM workspaces WHERE user_id = $1",
      [userId]
    );

    if (existingWs.rows.length > 0) {
      workspaceId = existingWs.rows[0].id;
      console.log(`Demo workspace exists (id=${workspaceId})`);
    } else {
      const workspaceResult = await client.query<{ id: number }>(
        `INSERT INTO workspaces (user_id, name, app_name, email_alerts_enabled, fail_open_on_error)
         VALUES ($1, $2, $3, true, false) RETURNING id`,
        [userId, "demo", "My AI App"]
      );
      workspaceId = workspaceResult.rows[0].id;
      console.log(`Created demo workspace (id=${workspaceId})`);
    }

    const existingRules = await client.query(
      "SELECT id FROM rules WHERE workspace_id = $1",
      [workspaceId]
    );

    if (existingRules.rows.length === 0) {
      await client.query(
        `INSERT INTO rules (workspace_id, block_unknown_domains, block_bulk_actions, block_cross_user_access,
          require_review_high_risk, detect_prompt_injection, rate_limit_actions, block_sensitive_exfiltration)
         VALUES ($1, true, true, true, true, true, true, true)`,
        [workspaceId]
      );
      console.log(`Created demo rules for workspace (id=${workspaceId})`);
    }

    const key = await generateApiKey();
    await client.query("DELETE FROM api_keys WHERE workspace_id = $1", [workspaceId]);
    const keyResult = await client.query<{ id: number }>(
      "INSERT INTO api_keys (workspace_id, key_hash, key_preview, active) VALUES ($1, $2, $3, true) RETURNING id",
      [workspaceId, key.keyHash, key.keyPreview]
    );
    console.log(`Demo API key created (id=${keyResult.rows[0].id})`);

    console.log(`\n=== Demo Credentials ===`);
    console.log(`Email:    ${DEMO_EMAIL}`);
    console.log(`Password: ${DEMO_PASSWORD}`);
    console.log(`API Key:  ${key.fullKey}`);
    console.log(`========================\n`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
