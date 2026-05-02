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
  apiKeysTable: tableProxy("api_keys"),
  actionLogsTable: tableProxy("action_logs"),
  rulesTable: tableProxy("rules"),
  workspacesTable: tableProxy("workspaces"),
  usersTable: tableProxy("users"),
  rateLimitBucketsTable: tableProxy("rate_limit_buckets"),
  certificatesTable: tableProxy("certificates"),
}));

vi.mock("@workspace/api-zod", () => ({
  FirewallExecuteBody: {
    safeParse: (body: unknown) => ({
      success: true,
      data: body,
    }),
  },
}));

vi.mock("bcryptjs", () => ({
  default: {
    compare: vi.fn(async () => true),
  },
}));

const sendDecisionAlert = vi.fn(async () => undefined);
const buildLogDeepLink = vi.fn(() => "https://example.test/logs?logId=1");

vi.mock("../src/lib/email", () => ({
  sendDecisionAlert,
  buildLogDeepLink,
}));

const ensureCertificate = vi.fn(async () => null);

vi.mock("../src/lib/certificates", () => ({
  ensureCertificate,
}));

const runFirewall = vi.fn();

vi.mock("../src/lib/firewall", () => ({
  runFirewall: (...args: unknown[]) => runFirewall(...args),
}));

const firewallRouter = (await import("../src/routes/firewall")).default;
const app = buildTestApp({ router: firewallRouter });

const STATIC_API_KEY = { id: 1, workspaceId: 1, keyHash: "$2a$10$abc", active: true };
const RULES_NO_RATE_LIMIT = {
  blockUnknownDomains: true,
  blockBulkActions: true,
  blockCrossUserAccess: true,
  requireReviewHighRisk: true,
  detectPromptInjection: true,
  rateLimitActions: false,
  blockSensitiveExfiltration: true,
};
const WORKSPACE_ALERTS_ON = {
  id: 1,
  userId: 1,
  name: "Acme",
  appName: "acme-bot",
  emailAlertsEnabled: true,
};
const WORKSPACE_ALERTS_OFF = { ...WORKSPACE_ALERTS_ON, emailAlertsEnabled: false };
const USER_ROW = { id: 1, email: "owner@example.com" };
const INSERTED_LOG = { id: 99 };

function queueExecuteFlow(opts: {
  workspace: typeof WORKSPACE_ALERTS_ON | typeof WORKSPACE_ALERTS_OFF;
  expectEmailLookup: boolean;
}): void {
  // 1. List api keys
  dbQueue.push([STATIC_API_KEY]);
  // 2. Update apiKey lastUsedAt (returns nothing meaningful)
  dbQueue.push([]);
  // 3. Rules lookup
  dbQueue.push([RULES_NO_RATE_LIMIT]);
  // 4. Workspace lookup
  dbQueue.push([opts.workspace]);
  // 5. Insert action log
  dbQueue.push([INSERTED_LOG]);
  if (opts.expectEmailLookup) {
    // 6. User lookup for email recipient
    dbQueue.push([USER_ROW]);
  }
}

beforeEach(() => {
  dbQueue.reset();
  dbSelect.mockClear();
  dbInsert.mockClear();
  dbUpdate.mockClear();
  sendDecisionAlert.mockClear();
  ensureCertificate.mockClear();
  runFirewall.mockReset();
});

describe("POST /api/firewall/execute — email alert side-effects", () => {
  it("sends exactly one email alert on a 'block' decision when emailAlertsEnabled is true", async () => {
    runFirewall.mockReturnValue({
      decision: "block",
      riskLevel: "high",
      reason: "prompt injection detected",
      promptInjectionDetected: true,
    });
    queueExecuteFlow({ workspace: WORKSPACE_ALERTS_ON, expectEmailLookup: true });

    const res = await request(app)
      .post("/api/firewall/execute")
      .send({ apiKey: "ag_test", action: "send_email", payload: {} });

    expect(res.status).toBe(200);
    expect(res.body.decision).toBe("block");

    // Allow the fire-and-forget void promise to settle.
    await new Promise((r) => setImmediate(r));

    expect(sendDecisionAlert).toHaveBeenCalledTimes(1);
    expect(sendDecisionAlert).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "owner@example.com",
        decision: "block",
        action: "send_email",
        logId: 99,
      })
    );
  });

  it("sends exactly one email alert on a 'review' decision when emailAlertsEnabled is true", async () => {
    runFirewall.mockReturnValue({
      decision: "review",
      riskLevel: "medium",
      reason: "needs human review",
      promptInjectionDetected: false,
    });
    queueExecuteFlow({ workspace: WORKSPACE_ALERTS_ON, expectEmailLookup: true });

    const res = await request(app)
      .post("/api/firewall/execute")
      .send({ apiKey: "ag_test", action: "transfer_funds", payload: {} });

    expect(res.status).toBe(200);
    expect(res.body.decision).toBe("review");

    await new Promise((r) => setImmediate(r));

    expect(sendDecisionAlert).toHaveBeenCalledTimes(1);
    expect(sendDecisionAlert.mock.calls[0]?.[0]).toMatchObject({
      decision: "review",
      to: "owner@example.com",
    });
  });

  it("never sends an email when emailAlertsEnabled is false", async () => {
    runFirewall.mockReturnValue({
      decision: "block",
      riskLevel: "high",
      reason: "prompt injection detected",
      promptInjectionDetected: true,
    });
    queueExecuteFlow({ workspace: WORKSPACE_ALERTS_OFF, expectEmailLookup: false });

    const res = await request(app)
      .post("/api/firewall/execute")
      .send({ apiKey: "ag_test", action: "send_email", payload: {} });

    expect(res.status).toBe(200);
    expect(res.body.decision).toBe("block");

    await new Promise((r) => setImmediate(r));

    expect(sendDecisionAlert).not.toHaveBeenCalled();
  });

  it("never sends an email when the decision is 'allow', regardless of the alert flag", async () => {
    runFirewall.mockReturnValue({
      decision: "allow",
      riskLevel: "low",
      reason: "ok",
      promptInjectionDetected: false,
    });
    queueExecuteFlow({ workspace: WORKSPACE_ALERTS_ON, expectEmailLookup: false });

    const res = await request(app)
      .post("/api/firewall/execute")
      .send({ apiKey: "ag_test", action: "send_email", payload: {} });

    expect(res.status).toBe(200);
    expect(res.body.decision).toBe("allow");

    await new Promise((r) => setImmediate(r));

    expect(sendDecisionAlert).not.toHaveBeenCalled();
    // Allow-decision should also try to issue a certificate (fire-and-forget).
    expect(ensureCertificate).toHaveBeenCalledTimes(1);
  });
});
