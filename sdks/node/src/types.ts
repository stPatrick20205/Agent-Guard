export type Decision = "allow" | "block" | "review";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface AgentGuardOptions {
  apiKey: string;
  baseUrl?: string;
  timeoutMs?: number;
  appName?: string;
  quiet?: boolean;
}

export interface CheckParams {
  action: string;
  payload: Record<string, unknown>;
  agentId?: string | null;
  appUserId?: string | null;
  appName?: string | null;
  riskContext?: Record<string, unknown>;
}

export interface CheckResult {
  decision: Decision;
  riskLevel: RiskLevel;
  reason: string;
  logId: number | null;
  promptInjectionDetected: boolean;
}
