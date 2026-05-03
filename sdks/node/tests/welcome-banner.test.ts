import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { AgentGuard, _resetWelcomeBannerForTests } from "../src/client.js";

const MOCK_KEY = "ag_test_key";
const MOCK_BASE = "http://localhost:9999/api";

describe("AgentGuard welcome banner", () => {
  let stderrSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    _resetWelcomeBannerForTests();
    delete process.env.AGENTGUARD_QUIET;
    stderrSpy = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
  });

  afterEach(() => {
    stderrSpy.mockRestore();
    delete process.env.AGENTGUARD_QUIET;
  });

  it("prints the banner exactly once across multiple instantiations", () => {
    new AgentGuard({ apiKey: MOCK_KEY, baseUrl: MOCK_BASE, appName: "demo-app" });
    new AgentGuard({ apiKey: MOCK_KEY, baseUrl: MOCK_BASE, appName: "demo-app" });
    new AgentGuard({ apiKey: MOCK_KEY, baseUrl: MOCK_BASE, appName: "other-app" });

    const bannerCalls = stderrSpy.mock.calls.filter((c) =>
      String(c[0]).includes("AgentGuard active")
    );
    expect(bannerCalls).toHaveLength(1);
    expect(String(bannerCalls[0][0])).toContain('for "demo-app"');
    expect(String(bannerCalls[0][0])).toContain(
      "http://localhost:9999/dashboard?app=demo-app"
    );
  });

  it("suppresses the banner when quiet option is set", () => {
    new AgentGuard({
      apiKey: MOCK_KEY,
      baseUrl: MOCK_BASE,
      appName: "demo-app",
      quiet: true,
    });
    expect(
      stderrSpy.mock.calls.some((c) => String(c[0]).includes("AgentGuard active"))
    ).toBe(false);
  });

  it("suppresses the banner when AGENTGUARD_QUIET env var is set", () => {
    process.env.AGENTGUARD_QUIET = "1";
    new AgentGuard({ apiKey: MOCK_KEY, baseUrl: MOCK_BASE, appName: "demo-app" });
    expect(
      stderrSpy.mock.calls.some((c) => String(c[0]).includes("AgentGuard active"))
    ).toBe(false);
  });

  it("exposes a dashboardUrl property derived from baseUrl + appName", () => {
    const g = new AgentGuard({
      apiKey: MOCK_KEY,
      baseUrl: MOCK_BASE,
      appName: "my app",
      quiet: true,
    });
    expect(g.dashboardUrl).toBe("http://localhost:9999/dashboard?app=my%20app");
  });

  it("dashboardUrl omits the query string when no appName is configured", () => {
    const g = new AgentGuard({
      apiKey: MOCK_KEY,
      baseUrl: MOCK_BASE,
      quiet: true,
    });
    expect(g.dashboardUrl).toBe("http://localhost:9999/dashboard");
  });
});
