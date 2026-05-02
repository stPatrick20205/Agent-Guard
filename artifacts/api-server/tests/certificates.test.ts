import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { DbQueue, chainable, tableProxy } from "./_helpers/db-mock";
import { buildTestApp } from "./_helpers/app";

const dbQueue = new DbQueue();

const dbSelect = vi.fn(() => chainable(dbQueue.next()));

vi.mock("@workspace/db", () => ({
  db: {
    select: dbSelect,
    insert: vi.fn(() => chainable([])),
    update: vi.fn(() => chainable([])),
  },
  pool: { connect: vi.fn() },
  certificatesTable: tableProxy("certificates"),
  workspacesTable: tableProxy("workspaces"),
  apiKeysTable: tableProxy("api_keys"),
  actionLogsTable: tableProxy("action_logs"),
  rulesTable: tableProxy("rules"),
  usersTable: tableProxy("users"),
  rateLimitBucketsTable: tableProxy("rate_limit_buckets"),
}));

const certificatesRouter = (await import("../src/routes/certificates")).default;

const app = buildTestApp({ router: certificatesRouter });

beforeEach(() => {
  dbQueue.reset();
  dbSelect.mockClear();
});

describe("GET /api/certificates/public/:uid", () => {
  it("returns the certificate without requiring auth when the uid is found", async () => {
    const issuedAt = new Date("2026-01-15T12:00:00Z");
    dbQueue.push([
      {
        id: 5,
        uid: "cert_abc123",
        appName: "acme-bot",
        issuedAt,
        workspaceId: 42,
      },
    ]);

    const res = await request(app).get("/api/certificates/public/cert_abc123");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: 5,
      uid: "cert_abc123",
      appName: "acme-bot",
      issuedAt: issuedAt.toISOString(),
      workspaceId: 42,
    });
    expect(dbSelect).toHaveBeenCalledTimes(1);
  });

  it("ignores the session entirely (works even without an authenticated user)", async () => {
    dbQueue.push([
      {
        id: 5,
        uid: "cert_xyz",
        appName: "acme-bot",
        issuedAt: new Date(),
        workspaceId: 42,
      },
    ]);

    const unauthApp = buildTestApp({ router: certificatesRouter, session: null });
    const res = await request(unauthApp).get("/api/certificates/public/cert_xyz");

    expect(res.status).toBe(200);
    expect(res.body.uid).toBe("cert_xyz");
  });

  it("returns 404 with an error body when the uid is unknown", async () => {
    dbQueue.push([]);

    const res = await request(app).get("/api/certificates/public/cert_unknown");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Certificate not found" });
  });
});
