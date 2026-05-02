import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { DbQueue, chainable, tableProxy } from "./_helpers/db-mock";
import { buildTestApp } from "./_helpers/app";

const dbQueue = new DbQueue();

const dbSelect = vi.fn(() => chainable(dbQueue.next()));
const dbInsert = vi.fn(() => chainable(dbQueue.next()));
const dbUpdate = vi.fn(() => chainable(dbQueue.next()));

vi.mock("@workspace/db", () => ({
  db: {
    select: dbSelect,
    insert: dbInsert,
    update: dbUpdate,
  },
  pool: { connect: vi.fn() },
  actionLogsTable: tableProxy("action_logs"),
  apiKeysTable: tableProxy("api_keys"),
  workspacesTable: tableProxy("workspaces"),
  rulesTable: tableProxy("rules"),
  certificatesTable: tableProxy("certificates"),
  usersTable: tableProxy("users"),
  rateLimitBucketsTable: tableProxy("rate_limit_buckets"),
}));

const openaiCreate = vi.fn();

vi.mock("@workspace/integrations-openai-ai-server", () => ({
  openai: {
    chat: {
      completions: {
        create: openaiCreate,
      },
    },
  },
  isOpenAiConfigured: () => true,
}));

const aiRouter = (await import("../src/routes/ai")).default;

const app = buildTestApp({ router: aiRouter });

beforeEach(() => {
  dbQueue.reset();
  dbSelect.mockClear();
  dbInsert.mockClear();
  dbUpdate.mockClear();
  openaiCreate.mockReset();
});

describe("POST /api/ai/logs/:id/explain", () => {
  it("returns the cached explanation without calling OpenAI when one already exists", async () => {
    dbQueue.push([
      {
        id: 7,
        workspaceId: 1,
        action: "send_email",
        decision: "block",
        riskLevel: "high",
        reason: "Prompt injection detected",
        promptInjectionDetected: true,
        payloadJson: { to: "evil@example.com" },
        aiRiskExplanation: "cached explanation",
        aiSuggestedFix: "cached fix",
      },
    ]);

    const res = await request(app).post("/api/ai/logs/7/explain").send();

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      logId: 7,
      riskExplanation: "cached explanation",
      suggestedFix: "cached fix",
      cached: true,
    });
    expect(openaiCreate).not.toHaveBeenCalled();
    expect(dbUpdate).not.toHaveBeenCalled();
  });

  it("calls OpenAI, parses JSON, persists the result, and returns it when no cache exists", async () => {
    dbQueue.push([
      {
        id: 11,
        workspaceId: 1,
        action: "send_email",
        decision: "block",
        riskLevel: "high",
        reason: "Bulk recipients",
        promptInjectionDetected: false,
        payloadJson: { to: ["a@b.com", "c@d.com"] },
        aiRiskExplanation: null,
        aiSuggestedFix: null,
      },
    ]);
    // Update returns nothing, but we still queue something for it to await.
    dbQueue.push([]);

    openaiCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              riskExplanation: "Sending to many recipients can leak data.",
              suggestedFix: "Limit recipients per call to a small allow-list.",
            }),
          },
        },
      ],
    });

    const res = await request(app).post("/api/ai/logs/11/explain").send();

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      logId: 11,
      cached: false,
      riskExplanation: "Sending to many recipients can leak data.",
      suggestedFix: "Limit recipients per call to a small allow-list.",
    });
    expect(openaiCreate).toHaveBeenCalledTimes(1);
    expect(dbUpdate).toHaveBeenCalledTimes(1);
  });

  it("falls back to a deterministic explanation when OpenAI returns malformed content", async () => {
    dbQueue.push([
      {
        id: 12,
        workspaceId: 1,
        action: "delete_account",
        decision: "review",
        riskLevel: "medium",
        reason: "Unusual activity",
        promptInjectionDetected: false,
        payloadJson: null,
        aiRiskExplanation: null,
        aiSuggestedFix: null,
      },
    ]);
    dbQueue.push([]);

    openaiCreate.mockResolvedValue({
      choices: [{ message: { content: "this is not json" } }],
    });

    const res = await request(app).post("/api/ai/logs/12/explain").send();

    expect(res.status).toBe(200);
    expect(res.body.cached).toBe(false);
    expect(res.body.riskExplanation).toContain("medium");
    expect(res.body.suggestedFix).toMatch(/AgentGuard rules/);
    expect(dbUpdate).toHaveBeenCalledTimes(1);
  });

  it("returns 400 when the id is invalid", async () => {
    const res = await request(app).post("/api/ai/logs/not-a-number/explain").send();
    expect(res.status).toBe(400);
    expect(openaiCreate).not.toHaveBeenCalled();
  });

  it("returns 404 when the log does not exist", async () => {
    dbQueue.push([]);
    const res = await request(app).post("/api/ai/logs/999/explain").send();
    expect(res.status).toBe(404);
    expect(openaiCreate).not.toHaveBeenCalled();
  });
});

describe("POST /api/ai/ask", () => {
  function queueAskContext(): void {
    // workspace
    dbQueue.push([{ id: 1, name: "Acme", appName: "acme-bot", emailAlertsEnabled: true, userId: 1 }]);
    // total
    dbQueue.push([{ total: 5 }]);
    // blocked
    dbQueue.push([{ blocked: 1 }]);
    // review
    dbQueue.push([{ review: 0 }]);
    // injections
    dbQueue.push([{ injections: 1 }]);
    // recent
    dbQueue.push([
      {
        decision: "block",
        riskLevel: "high",
        action: "send_email",
        reason: "prompt injection",
        promptInjectionDetected: true,
      },
    ]);
    // rules
    dbQueue.push([
      {
        blockUnknownDomains: true,
        blockBulkActions: true,
        blockCrossUserAccess: true,
        requireReviewHighRisk: true,
        detectPromptInjection: true,
        rateLimitActions: false,
        blockSensitiveExfiltration: true,
      },
    ]);
  }

  it("returns 400 when the question is missing", async () => {
    const res = await request(app).post("/api/ai/ask").send({});
    expect(res.status).toBe(400);
    expect(openaiCreate).not.toHaveBeenCalled();
  });

  it("returns 400 when the question is too long", async () => {
    const res = await request(app)
      .post("/api/ai/ask")
      .send({ question: "x".repeat(1001) });
    expect(res.status).toBe(400);
  });

  it("returns the OpenAI answer when the call succeeds", async () => {
    queueAskContext();
    openaiCreate.mockResolvedValue({
      choices: [{ message: { content: "Things look calm overall." } }],
    });

    const res = await request(app).post("/api/ai/ask").send({ question: "How am I doing?" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ answer: "Things look calm overall." });
    expect(openaiCreate).toHaveBeenCalledTimes(1);
  });

  it("returns a friendly fallback when OpenAI throws", async () => {
    queueAskContext();
    openaiCreate.mockRejectedValue(new Error("boom"));

    const res = await request(app).post("/api/ai/ask").send({ question: "How am I doing?" });

    expect(res.status).toBe(200);
    expect(res.body.answer).toMatch(/couldn't generate/i);
  });
});

describe("GET /api/ai/summary", () => {
  it("short-circuits with a friendly message when there is no recent activity", async () => {
    dbQueue.push([]);
    const res = await request(app).get("/api/ai/summary");
    expect(res.status).toBe(200);
    expect(res.body.windowHours).toBe(24);
    expect(res.body.summary).toMatch(/No firewall activity/i);
    expect(openaiCreate).not.toHaveBeenCalled();
  });

  it("calls OpenAI for an executive summary when activity exists", async () => {
    dbQueue.push([
      {
        decision: "block",
        riskLevel: "high",
        action: "send_email",
        reason: "prompt injection",
        promptInjectionDetected: true,
      },
      {
        decision: "allow",
        riskLevel: "low",
        action: "send_email",
        reason: "ok",
        promptInjectionDetected: false,
      },
    ]);
    openaiCreate.mockResolvedValue({
      choices: [{ message: { content: "Two events; one block. Watch injections." } }],
    });

    const res = await request(app).get("/api/ai/summary");

    expect(res.status).toBe(200);
    expect(res.body.summary).toBe("Two events; one block. Watch injections.");
    expect(openaiCreate).toHaveBeenCalledTimes(1);
  });

  it("returns a deterministic fallback summary when OpenAI returns nothing", async () => {
    dbQueue.push([
      {
        decision: "block",
        riskLevel: "high",
        action: "send_email",
        reason: "prompt injection",
        promptInjectionDetected: true,
      },
    ]);
    openaiCreate.mockResolvedValue({ choices: [{ message: { content: "" } }] });

    const res = await request(app).get("/api/ai/summary");

    expect(res.status).toBe(200);
    expect(res.body.summary).toMatch(/1 actions in the last 24h/);
  });
});
