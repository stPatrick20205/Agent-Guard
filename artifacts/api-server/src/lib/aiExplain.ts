import { db, actionLogsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq } from "drizzle-orm";
import type { Logger } from "pino";

const MODEL = "gpt-5.4";
const MAX_COMPLETION_TOKENS = 8192;

export type ExplainShape = { riskExplanation: string; suggestedFix: string };

export function safeJsonParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

export interface ExplainLogInput {
  id: number;
  action: string;
  decision: string;
  riskLevel: string;
  reason: string;
  promptInjectionDetected: boolean;
  payloadJson: unknown;
}

export async function generateAndStoreExplanation(
  log: ExplainLogInput,
  logger: Logger,
): Promise<ExplainShape> {
  const payloadStr = log.payloadJson ? JSON.stringify(log.payloadJson).slice(0, 1500) : "(no payload)";

  const prompt = `You are a senior AI safety engineer reviewing an AgentGuard firewall decision.

Action: ${log.action}
Decision: ${log.decision.toUpperCase()}
Risk level: ${log.riskLevel}
Firewall reason: ${log.reason}
Prompt injection detected: ${log.promptInjectionDetected ? "yes" : "no"}
Payload (truncated): ${payloadStr}

Respond ONLY with strict JSON in this exact shape (no prose, no markdown):
{
  "riskExplanation": "2-3 sentences explaining WHY this is risky in plain language a developer can understand",
  "suggestedFix": "1-2 concrete sentences telling the developer how to harden their app or rule"
}`;

  let parsed: ExplainShape | null = null;
  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      messages: [
        { role: "system", content: "You return only valid JSON. No markdown, no prose outside the JSON." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });
    const content = completion.choices?.[0]?.message?.content ?? "";
    parsed = safeJsonParse<ExplainShape>(content);
  } catch (err) {
    logger.warn({ err, logId: log.id }, "[ai] explain completion failed");
  }

  if (!parsed?.riskExplanation || !parsed?.suggestedFix) {
    parsed = {
      riskExplanation: `This action was marked ${log.riskLevel} risk because: ${log.reason}`,
      suggestedFix: "Review the AgentGuard rules in Settings and consider tightening payload validation in your AI agent's prompt.",
    };
  }

  await db
    .update(actionLogsTable)
    .set({ aiRiskExplanation: parsed.riskExplanation, aiSuggestedFix: parsed.suggestedFix })
    .where(eq(actionLogsTable.id, log.id));

  return parsed;
}

export function enrichLogInBackground(log: ExplainLogInput, logger: Logger): void {
  void generateAndStoreExplanation(log, logger).catch((err) => {
    logger.warn({ err, logId: log.id }, "[ai] background enrichment failed");
  });
}
