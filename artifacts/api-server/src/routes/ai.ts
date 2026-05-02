import { Router, type IRouter } from "express";
import { db, actionLogsTable, workspacesTable, rulesTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import "../lib/sessionTypes";

const router: IRouter = Router();

const MODEL = "gpt-5.4";
const MAX_COMPLETION_TOKENS = 8192;

type ExplainShape = { riskExplanation: string; suggestedFix: string };

function safeJsonParse<T>(raw: string): T | null {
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

router.post("/ai/logs/:id/explain", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const id = Number(req.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    res.status(400).json({ error: "Invalid log id" });
    return;
  }

  const [log] = await db
    .select()
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.id, id), eq(actionLogsTable.workspaceId, workspaceId)));

  if (!log) {
    res.status(404).json({ error: "Log not found" });
    return;
  }

  if (log.aiRiskExplanation && log.aiSuggestedFix) {
    res.json({
      logId: log.id,
      riskExplanation: log.aiRiskExplanation,
      suggestedFix: log.aiSuggestedFix,
      cached: true,
    });
    return;
  }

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
    req.log.warn({ err, logId: id }, "[ai] explain completion failed");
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
    .where(eq(actionLogsTable.id, id));

  res.json({
    logId: id,
    riskExplanation: parsed.riskExplanation,
    suggestedFix: parsed.suggestedFix,
    cached: false,
  });
});

router.post("/ai/ask", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  if (!question) {
    res.status(400).json({ error: "question is required" });
    return;
  }
  if (question.length > 1000) {
    res.status(400).json({ error: "question too long (max 1000 chars)" });
    return;
  }

  const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.id, workspaceId));
  const [{ total }] = await db.select({ total: count() }).from(actionLogsTable).where(eq(actionLogsTable.workspaceId, workspaceId));
  const [{ blocked }] = await db
    .select({ blocked: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.decision, "block")));
  const [{ review }] = await db
    .select({ review: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.decision, "review")));
  const [{ injections }] = await db
    .select({ injections: count() })
    .from(actionLogsTable)
    .where(and(eq(actionLogsTable.workspaceId, workspaceId), eq(actionLogsTable.promptInjectionDetected, true)));

  const recent = await db
    .select()
    .from(actionLogsTable)
    .where(eq(actionLogsTable.workspaceId, workspaceId))
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(20);

  const [rules] = await db.select().from(rulesTable).where(eq(rulesTable.workspaceId, workspaceId));

  const activeRuleNames: string[] = [];
  const inactiveRuleNames: string[] = [];
  const ruleEntries: Array<[keyof typeof rules, string]> = rules ? [
    ["blockUnknownDomains", "block unknown domains"],
    ["blockBulkActions", "block bulk actions"],
    ["blockCrossUserAccess", "block cross-user access"],
    ["requireReviewHighRisk", "require human review for high-risk actions"],
    ["detectPromptInjection", "detect prompt injection"],
    ["rateLimitActions", "rate-limit actions (20/min)"],
    ["blockSensitiveExfiltration", "block sensitive data exfiltration"],
  ] : [];
  for (const [key, label] of ruleEntries) {
    if (rules?.[key]) activeRuleNames.push(label);
    else inactiveRuleNames.push(label);
  }
  const rulesSummary = rules
    ? `Active rules: ${activeRuleNames.join(", ") || "(none)"}${inactiveRuleNames.length ? `\nDisabled rules: ${inactiveRuleNames.join(", ")}` : ""}`
    : "Rules: defaults (all on)";

  const recentSummary = recent.map(r =>
    `- [${r.decision}/${r.riskLevel}] ${r.action}${r.promptInjectionDetected ? " (injection)" : ""}: ${r.reason.slice(0, 120)}`
  ).join("\n") || "(none yet)";

  const context = `Workspace: ${workspace?.name ?? "unknown"}
App name: ${workspace?.appName ?? "(not set)"}
Email alerts: ${workspace?.emailAlertsEnabled ? "on" : "off"}

${rulesSummary}

Stats:
- total actions: ${Number(total)}
- blocked: ${Number(blocked)}
- review: ${Number(review)}
- prompt injections detected: ${Number(injections)}

Recent activity (last 20, most recent first):
${recentSummary}`;

  let answer = "";
  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      messages: [
        {
          role: "system",
          content: "You are AgentGuard's friendly safety assistant. Answer questions about the user's AI app monitoring data using the workspace context provided. Be concise (under 150 words), use bullet points when listing things, and never invent data not present in the context. If the question is unrelated to AI safety/monitoring, gently redirect."
        },
        { role: "user", content: `${context}\n\nQuestion: ${question}` },
      ],
    });
    answer = completion.choices?.[0]?.message?.content?.trim() ?? "";
  } catch (err) {
    req.log.warn({ err }, "[ai] ask completion failed");
  }

  if (!answer) {
    answer = "I couldn't generate an answer right now. Please try again in a moment.";
  }

  res.json({ answer });
});

router.get("/ai/summary", requireAuth, async (req, res): Promise<void> => {
  const workspaceId = req.session.workspaceId!;
  const windowHours = 24;
  const since = new Date(Date.now() - windowHours * 3600 * 1000);

  const recent = await db
    .select()
    .from(actionLogsTable)
    .where(and(
      eq(actionLogsTable.workspaceId, workspaceId),
      sql`${actionLogsTable.createdAt} >= ${since}`,
    ))
    .orderBy(desc(actionLogsTable.createdAt))
    .limit(50);

  if (recent.length === 0) {
    res.json({
      summary: "No firewall activity in the last 24 hours. Once your AI app makes its first protected action, you'll see a personalised summary here.",
      windowHours,
    });
    return;
  }

  const blocked = recent.filter(r => r.decision === "block").length;
  const review = recent.filter(r => r.decision === "review").length;
  const injections = recent.filter(r => r.promptInjectionDetected).length;

  const compact = recent.slice(0, 20).map(r =>
    `${r.decision}/${r.riskLevel}: ${r.action} — ${r.reason.slice(0, 80)}`
  ).join("\n");

  const prompt = `In the last ${windowHours}h there were ${recent.length} actions: ${blocked} blocked, ${review} review, ${injections} prompt injections.

Recent log lines:
${compact}

Write a 2-sentence executive summary for the dashboard. First sentence: overall posture (calm vs eventful). Second sentence: the single biggest pattern or thing the user should know. Plain language, no markdown.`;

  let summary = "";
  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: 512,
      messages: [
        { role: "system", content: "You write tight, friendly dashboard summaries. Two sentences max. No markdown, no preamble." },
        { role: "user", content: prompt },
      ],
    });
    summary = completion.choices?.[0]?.message?.content?.trim() ?? "";
  } catch (err) {
    req.log.warn({ err }, "[ai] summary completion failed");
  }

  if (!summary) {
    summary = `${recent.length} actions in the last ${windowHours}h — ${blocked} blocked, ${review} flagged for review, ${injections} prompt injections detected.`;
  }

  res.json({ summary, windowHours });
});

export default router;
