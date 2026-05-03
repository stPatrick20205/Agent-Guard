import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

/**
 * Promote a single admin email defined in env vars at server startup.
 * Safe because INITIAL_ADMIN_EMAIL is set only by the project owner via
 * trusted environment variables — never from user-supplied request input.
 * The user must already exist in the database (i.e. has signed up).
 */
export async function promoteInitialAdmin(): Promise<void> {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) return;
  // Hard guardrail: never promote the public demo account, even if misconfigured.
  if (email === "demo@agentguard.dev") {
    console.warn("[admin-bootstrap] Refusing to promote public demo account to admin");
    return;
  }
  const result = await db
    .update(usersTable)
    .set({ isAdmin: true })
    .where(eq(usersTable.email, email))
    .returning({ id: usersTable.id, email: usersTable.email });
  if (result.length > 0) {
    console.log(`[admin-bootstrap] Promoted ${result[0].email} to admin`);
  } else {
    console.log(`[admin-bootstrap] INITIAL_ADMIN_EMAIL=${email} not found in users table yet — sign up first`);
  }
}
