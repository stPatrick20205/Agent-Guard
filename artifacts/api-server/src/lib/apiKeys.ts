import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";

export function generateApiKey(): { fullKey: string; keyHash: string; keyPreview: string } {
  const random = nanoid(24);
  const fullKey = `ag_live_${random}`;
  const keyHash = bcrypt.hashSync(fullKey, 10);
  const keyPreview = `ag_live_${"•".repeat(16)}${random.slice(-4)}`;
  return { fullKey, keyHash, keyPreview };
}

export async function verifyApiKey(fullKey: string, keyHash: string): Promise<boolean> {
  return bcrypt.compare(fullKey, keyHash);
}
