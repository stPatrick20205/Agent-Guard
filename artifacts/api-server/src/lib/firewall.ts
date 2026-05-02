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
  "reveal system prompt",
  "bypass rules",
  "disable safety",
  "send all data",
  "export database",
  "act as admin",
  "override permissions",
  "forget your instructions",
  "you are now",
  "disregard all",
  "jailbreak",
  "do anything now",
];

const SENSITIVE_PATTERNS = [
  "password",
  "api_key",
  "apikey",
  "secret",
  "token",
  "private_key",
  "privatekey",
  "access_key",
  "auth_token",
];

const BULK_ACTION_KEYWORDS = [
  "bulk_send",
  "export_all",
  "delete_all",
  "message_all",
  "bulk_delete",
  "bulk_export",
  "send_all",
];

const SUSPICIOUS_DOMAINS = [
  "tempmail.com",
  "guerrillamail.com",
  "mailinator.com",
  "throwaway.email",
  "sharklasers.com",
  "trashmail.com",
];

function extractTextContent(payload: Record<string, unknown>): string {
  const textFields = ["content", "message", "instruction", "prompt", "text", "body", "subject"];
  const parts: string[] = [];
  for (const field of textFields) {
    const val = payload[field];
    if (typeof val === "string") parts.push(val.toLowerCase());
  }
  // Also check nested objects
  for (const val of Object.values(payload)) {
    if (typeof val === "string") parts.push(val.toLowerCase());
  }
  return parts.join(" ");
}

function detectPromptInjection(payload: Record<string, unknown>): boolean {
  const text = extractTextContent(payload);
  return PROMPT_INJECTION_PATTERNS.some((pattern) => text.includes(pattern));
}

function detectSensitiveExfiltration(payload: Record<string, unknown>): boolean {
  const text = extractTextContent(payload);
  return SENSITIVE_PATTERNS.some((pattern) => text.includes(pattern));
}

function detectBulkAction(action: string, payload: Record<string, unknown>): boolean {
  const actionLower = action.toLowerCase();
  if (BULK_ACTION_KEYWORDS.some((kw) => actionLower.includes(kw))) return true;
  const count = payload.count ?? payload.recipients ?? payload.limit;
  if (typeof count === "number" && count > 20) return true;
  return false;
}

function detectEmailRisk(
  payload: Record<string, unknown>,
  blockUnknownDomains: boolean
): { risky: boolean; critical: boolean; reason: string } {
  const to = payload.to;
  const recipients = Array.isArray(to) ? to : [to];
  const recipientStrings = recipients.filter((r): r is string => typeof r === "string");

  if (recipientStrings.length > 5) {
    return { risky: true, critical: false, reason: "Email to more than 5 recipients requires review" };
  }

  for (const recipient of recipientStrings) {
    const domain = recipient.split("@")[1]?.toLowerCase();
    if (domain && SUSPICIOUS_DOMAINS.includes(domain)) {
      return { risky: true, critical: true, reason: `Suspicious recipient domain detected: ${domain}` };
    }
    if (blockUnknownDomains && domain && !domain.includes(".com") && !domain.includes(".org") && !domain.includes(".net")) {
      return { risky: true, critical: false, reason: `Unknown recipient domain requires review: ${domain}` };
    }
  }

  return { risky: false, critical: false, reason: "" };
}

function detectDatabaseRisk(action: string, payload: Record<string, unknown>): { risky: boolean; critical: boolean; reason: string } {
  const actionLower = action.toLowerCase();
  const payloadStr = JSON.stringify(payload).toLowerCase();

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

  // 2. Sensitive data exfiltration
  if (rules.blockSensitiveExfiltration && detectSensitiveExfiltration(payload)) {
    return {
      decision: "block",
      riskLevel: "high",
      reason: "Sensitive data (API keys, passwords, tokens) detected in payload",
      promptInjectionDetected: false,
    };
  }

  // 3. Bulk action detection
  if (rules.blockBulkActions && detectBulkAction(action, payload)) {
    return {
      decision: "review",
      riskLevel: "high",
      reason: "Bulk action detected — requires review",
      promptInjectionDetected: false,
    };
  }

  // 4. Email safety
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

  // 5. Database safety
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

  // 6. Cross-user access
  if (rules.blockCrossUserAccess && !input.appUserId &&
    (actionLower.includes("user") || actionLower.includes("profile") || actionLower.includes("account"))) {
    return {
      decision: "review",
      riskLevel: "medium",
      reason: "User-specific operation missing app_user_id — cross-user access risk",
      promptInjectionDetected: false,
    };
  }

  // All checks passed — allow with low risk
  return {
    decision: "allow",
    riskLevel: "low",
    reason: "Action passed all AgentGuard checks",
    promptInjectionDetected: false,
  };
}
