import crypto from "node:crypto";

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function getSecret(): string {
  const secret = process.env["SESSION_SECRET"];
  if (secret) return secret;
  if (process.env["NODE_ENV"] === "production") {
    throw new Error("SESSION_SECRET must be set in production");
  }
  return "agentguard-dev-secret-change-in-production";
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function mintAuthToken(userId: number, workspaceId: number): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${userId}.${workspaceId}.${expiresAt}`;
  const sig = sign(payload);
  return `${payload}.${sig}`;
}

export function verifyAuthToken(
  token: string,
): { userId: number; workspaceId: number } | null {
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [uidStr, wsStr, expStr, sig] = parts;
  if (!uidStr || !wsStr || !expStr || !sig) return null;
  const payload = `${uidStr}.${wsStr}.${expStr}`;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
  const userId = Number(uidStr);
  const workspaceId = Number(wsStr);
  if (!Number.isFinite(userId) || !Number.isFinite(workspaceId)) return null;
  return { userId, workspaceId };
}
