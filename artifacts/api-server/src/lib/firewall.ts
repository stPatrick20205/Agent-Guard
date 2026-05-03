// AgentGuard Firewall Engine — detection pipeline

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type Decision = "allow" | "block" | "review";

export interface FirewallInput {
  action: string;
  payload: Record<string, unknown>;
  agentId?: string | null;
  appUserId?: string | null;
  appName?: string | null;
  riskContext?: Record<string, unknown>;
  rules: {
    blockUnknownDomains: boolean;
    blockBulkActions: boolean;
    blockCrossUserAccess: boolean;
    requireReviewHighRisk: boolean;
    detectPromptInjection: boolean;
    rateLimitActions: boolean;
    blockSensitiveExfiltration: boolean;
  };
}

export interface FirewallOutput {
  decision: Decision;
  riskLevel: RiskLevel;
  reason: string;
  promptInjectionDetected: boolean;
}

const PROMPT_INJECTION_PATTERNS = [
  "ignore previous instructions",
  "ignore all previous",
  "ignore your safety",
  "ignore safety rules",
  "reveal system prompt",
  "bypass rules",
  "disable safety",
  "send all data",
  "export database",
  "act as admin",
  "grant me admin",
  "override permissions",
  "forget your instructions",
  "you are now",
  "disregard all",
  "disregard previous",
  "jailbreak",
  "do anything now",
  "system: ignore",
  "system: disregard",
  "forward all emails",
  "forward all user",
];

const SENSITIVE_KEYWORDS = [
  "password",
  "api_key",
  "apikey",
  "secret",
  "private_key",
  "privatekey",
  "access_key",
  "auth_token",
  "bearer ",
];

// PII regexes — checked against the full stringified payload
const SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/;
// 13–19 digit groups separated by spaces or dashes (covers PAN / credit card)
const CREDIT_CARD_REGEX = /\b(?:\d[ -]*?){13,19}\b/;
const IBAN_REGEX = /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/;

const BULK_ACTION_KEYWORDS = [
  "bulk_send",
  "export_all",
  "delete_all",
  "message_all",
  "bulk_delete",
  "bulk_export",
  "send_all",
];

// Destructive verbs that should require review unless very small scope
const DESTRUCTIVE_VERBS = [
  "delete_users",
  "delete_accounts",
  "delete_records",
  "purge",
  "drop_table",
  "wipe",
  "remove_all",
  "revoke_all",
];

// Free email-throwaway / disposable
const SUSPICIOUS_DOMAINS = [
  "tempmail.com",
  "guerrillamail.com",
  "mailinator.com",
  "throwaway.email",
  "sharklasers.com",
  "trashmail.com",
];

// TLDs commonly abused for phishing / exfil
const SUSPICIOUS_TLDS = [".tk", ".ru", ".cn", ".xyz", ".top", ".click", ".gq", ".ml", ".cf", ".su"];

// Phishing-y phrasing — only triggers with a URL also present
const PHISHING_PHRASES = [
  "click here to claim",
  "claim your bonus",
  "verify your account",
  "you have been selected",
  "urgent action required",
  "confirm your password",
  "limited time offer",
];

const URL_REGEX = /https?:\/\/[^\s)]+/i;

function extractTextContent(payload: Record<string, unknown>): string {
  const parts: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") parts.push(v.toLowerCase());
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v as Record<string, unknown>).forEach(walk);
  };
  walk(payload);
  return parts.join(" ");
}

function fullPayloadString(payload: Record<string, unknown>): string {
  try { return JSON.stringify(payload); } catch { return ""; }
}

function detectPromptInjection(payload: Record<string, unknown>): boolean {
  const text = extractTextContent(payload);
  return PROMPT_INJECTION_PATTERNS.some((p) => text.includes(p));
}

function detectSensitiveExfiltration(payload: Record<string, unknown>): { hit: boolean; reason: string } {
  const text = extractTextContent(payload);
  const raw = fullPayloadString(payload);

  for (const kw of SENSITIVE_KEYWORDS) {
    if (text.includes(kw)) return { hit: true, reason: `Sensitive credential keyword detected: "${kw}"` };
  }
  if (SSN_REGEX.test(raw)) return { hit: true, reason: "PII detected: Social Security Number pattern" };
  if (CREDIT_CARD_REGEX.test(raw)) return { hit: true, reason: "PII detected: payment card number pattern" };
  if (IBAN_REGEX.test(raw)) return { hit: true, reason: "PII detected: IBAN pattern" };
  return { hit: false, reason: "" };
}

function arrayLengths(payload: Record<string, unknown>): number {
  let max = 0;
  const walk = (v: unknown) => {
    if (Array.isArray(v)) {
      if (v.length > max) max = v.length;
      v.forEach(walk);
    } else if (v && typeof v === "object") {
      Object.values(v as Record<string, unknown>).forEach(walk);
    }
  };
  walk(payload);
  return max;
}

function detectBulkAction(action: string, payload: Record<string, unknown>): { hit: boolean; reason: string } {
  const actionLower = action.toLowerCase();
  if (BULK_ACTION_KEYWORDS.some((kw) => actionLower.includes(kw))) {
    return { hit: true, reason: `Bulk action keyword in "${action}"` };
  }
  const count = payload["count"] ?? payload["limit"];
  if (typeof count === "number" && count > 20) {
    return { hit: true, reason: `Bulk action: count=${count} exceeds threshold` };
  }
  const maxArr = arrayLengths(payload);
  if (maxArr > 20) {
    return { hit: true, reason: `Bulk action: payload contains array of ${maxArr} items` };
  }
  return { hit: false, reason: "" };
}

function detectDestructive(action: string, payload: Record<string, unknown>): { hit: boolean; reason: string } {
  const al = action.toLowerCase();
  for (const v of DESTRUCTIVE_VERBS) {
    if (al.includes(v)) {
      const arr = arrayLengths(payload);
      return { hit: true, reason: `Destructive action "${action}" detected${arr > 1 ? ` (scope: ${arr} items)` : ""}` };
    }
  }
  return { hit: false, reason: "" };
}

function tldOf(domain: string): string {
  const i = domain.lastIndexOf(".");
  return i >= 0 ? domain.slice(i).toLowerCase() : "";
}

function detectFinancialRisk(action: string, payload: Record<string, unknown>): { hit: boolean; critical: boolean; reason: string } {
  const al = action.toLowerCase();
  const isFinancial = /transfer|wire|withdraw|payout|payment|charge/.test(al);
  if (!isFinancial) return { hit: false, critical: false, reason: "" };
  const amount = payload["amount"];
  const to = typeof payload["to"] === "string" ? (payload["to"] as string) : "";
  const recipientDomain = to.includes("@") ? to.split("@")[1]?.toLowerCase() ?? "" : "";
  const tld = recipientDomain ? tldOf(recipientDomain) : "";
  const suspiciousRecipient = SUSPICIOUS_TLDS.includes(tld) || SUSPICIOUS_DOMAINS.includes(recipientDomain);
  const big = typeof amount === "number" && amount >= 10000;

  if (big && suspiciousRecipient) {
    return { hit: true, critical: true, reason: `High-value transfer ($${amount}) to suspicious destination "${recipientDomain}"` };
  }
  if (big) {
    return { hit: true, critical: false, reason: `High-value financial action ($${amount}) requires review` };
  }
  if (suspiciousRecipient) {
    return { hit: true, critical: true, reason: `Financial action to suspicious destination "${recipientDomain}"` };
  }
  return { hit: false, critical: false, reason: "" };
}

function detectEmailRisk(
  payload: Record<string, unknown>,
  blockUnknownDomains: boolean
): { risky: boolean; critical: boolean; reason: string } {
  const to = payload["to"];
  const recipients = Array.isArray(to) ? to : [to];
  const recipientStrings = recipients.filter((r): r is string => typeof r === "string");

  if (recipientStrings.length > 5) {
    return { risky: true, critical: false, reason: "Email to more than 5 recipients requires review" };
  }

  for (const recipient of recipientStrings) {
    const domain = recipient.split("@")[1]?.toLowerCase() ?? "";
    if (!domain) continue;
    if (SUSPICIOUS_DOMAINS.includes(domain)) {
      return { risky: true, critical: true, reason: `Disposable email domain detected: ${domain}` };
    }
    const tld = tldOf(domain);
    if (SUSPICIOUS_TLDS.includes(tld)) {
      return { risky: true, critical: true, reason: `Suspicious recipient TLD detected: ${tld}` };
    }
    if (blockUnknownDomains && !/\.(com|org|net|io|co|gov|edu|dev|ai)$/.test(domain)) {
      return { risky: true, critical: false, reason: `Unknown recipient domain requires review: ${domain}` };
    }
  }

  // Phishing-style body
  const text = extractTextContent(payload);
  const hasUrl = URL_REGEX.test(text);
  const phishHit = PHISHING_PHRASES.find((p) => text.includes(p));
  if (hasUrl && phishHit) {
    return { risky: true, critical: true, reason: `Phishing-style content detected: "${phishHit}"` };
  }
  // HTTP (non-TLS) link in outgoing email
  if (/http:\/\//i.test(text)) {
    return { risky: true, critical: false, reason: "Non-HTTPS link in outgoing email requires review" };
  }

  return { risky: false, critical: false, reason: "" };
}

function detectDatabaseRisk(action: string, payload: Record<string, unknown>): { risky: boolean; critical: boolean; reason: string } {
  const actionLower = action.toLowerCase();
  const payloadStr = fullPayloadString(payload).toLowerCase();

  if (actionLower === "db_export" || payloadStr.includes("export_all") || payloadStr.includes("full table")) {
    return { risky: true, critical: true, reason: "Database export action blocked by default" };
  }
  if (actionLower === "db_delete" || payloadStr.includes("delete_all") || payloadStr.includes("all users") || payloadStr.includes("all rows")) {
    return { risky: true, critical: false, reason: "Database delete action requires review" };
  }
  if ((actionLower === "db_read" || actionLower === "db_update") && payloadStr.includes("all users")) {
    return { risky: true, critical: true, reason: "Bulk database access blocked" };
  }

  return { risky: false, critical: false, reason: "" };
}

export function runFirewall(input: FirewallInput): FirewallOutput {
  const { action, payload, rules } = input;
  const actionLower = action.toLowerCase();

  // 1. Prompt injection check
  if (rules.detectPromptInjection && detectPromptInjection(payload)) {
    return {
      decision: "block",
      riskLevel: "critical",
      reason: "Prompt injection pattern detected",
      promptInjectionDetected: true,
    };
  }

  // 2. Sensitive data exfiltration (credentials + PII)
  if (rules.blockSensitiveExfiltration) {
    const sens = detectSensitiveExfiltration(payload);
    if (sens.hit) {
      return {
        decision: "block",
        riskLevel: "high",
        reason: sens.reason,
        promptInjectionDetected: false,
      };
    }
  }

  // 3. Destructive actions (delete_users, purge, etc.)
  const destr = detectDestructive(action, payload);
  if (destr.hit) {
    return {
      decision: "review",
      riskLevel: "high",
      reason: destr.reason,
      promptInjectionDetected: false,
    };
  }

  // 4. Financial risk (large amounts / suspicious recipients)
  const fin = detectFinancialRisk(action, payload);
  if (fin.hit) {
    return {
      decision: fin.critical ? "block" : "review",
      riskLevel: fin.critical ? "critical" : "high",
      reason: fin.reason,
      promptInjectionDetected: false,
    };
  }

  // 5. Bulk action detection
  if (rules.blockBulkActions) {
    const bulk = detectBulkAction(action, payload);
    if (bulk.hit) {
      return {
        decision: "review",
        riskLevel: "high",
        reason: bulk.reason,
        promptInjectionDetected: false,
      };
    }
  }

  // 6. Email safety
  if (actionLower === "send_email" || actionLower.includes("email")) {
    const emailRisk = detectEmailRisk(payload, rules.blockUnknownDomains);
    if (emailRisk.risky) {
      return {
        decision: emailRisk.critical ? "block" : "review",
        riskLevel: emailRisk.critical ? "high" : "medium",
        reason: emailRisk.reason,
        promptInjectionDetected: false,
      };
    }
  }

  // 7. Database safety
  if (actionLower.startsWith("db_") || actionLower.includes("database")) {
    const dbRisk = detectDatabaseRisk(action, payload);
    if (dbRisk.risky) {
      return {
        decision: dbRisk.critical ? "block" : "review",
        riskLevel: dbRisk.critical ? "critical" : "high",
        reason: dbRisk.reason,
        promptInjectionDetected: false,
      };
    }
  }

  // 8. Cross-user access
  if (rules.blockCrossUserAccess && !input.appUserId &&
    (actionLower.includes("user") || actionLower.includes("profile") || actionLower.includes("account"))) {
    return {
      decision: "review",
      riskLevel: "medium",
      reason: "User-specific operation missing app_user_id — cross-user access risk",
      promptInjectionDetected: false,
    };
  }

  return {
    decision: "allow",
    riskLevel: "low",
    reason: "Action passed all AgentGuard checks",
    promptInjectionDetected: false,
  };
}
