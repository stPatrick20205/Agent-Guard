import {
  AgentGuardAuthError,
  AgentGuardNetworkError,
  AgentGuardServerError,
} from "./errors.js";
import type { AgentGuardOptions, CheckParams, CheckResult } from "./types.js";

const DEFAULT_BASE_URL = "https://agent-guard-gatiscinovskis.replit.app/api";
const DEFAULT_TIMEOUT_MS = 5_000;
const MAX_RETRIES = 1;

let _greeted = false;

export function _resetWelcomeBannerForTests(): void {
  _greeted = false;
}

function deriveDashboardUrl(baseUrl: string, appName?: string): string {
  const root = baseUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");
  const dashboard = `${root}/dashboard`;
  return appName ? `${dashboard}?app=${encodeURIComponent(appName)}` : dashboard;
}

export class AgentGuard {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly appName?: string;
  readonly dashboardUrl: string;

  constructor(options: AgentGuardOptions) {
    if (!options.apiKey) {
      throw new AgentGuardAuthError("apiKey is required");
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (
      options.baseUrl ??
      process.env["AGENTGUARD_BASE_URL"] ??
      DEFAULT_BASE_URL
    ).replace(/\/$/, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.appName = options.appName;
    this.dashboardUrl = deriveDashboardUrl(this.baseUrl, this.appName);

    const quiet =
      options.quiet === true ||
      process.env["AGENTGUARD_QUIET"] === "1" ||
      process.env["AGENTGUARD_QUIET"] === "true";

    if (!_greeted && !quiet) {
      _greeted = true;
      const label = this.appName ? ` for "${this.appName}"` : "";
      process.stderr.write(
        `AgentGuard active${label} \u2014 view live activity at ${this.dashboardUrl}\n`
      );
    }
  }

  async check(params: CheckParams): Promise<CheckResult> {
    const body = JSON.stringify({
      apiKey: this.apiKey,
      action: params.action,
      payload: params.payload,
      agentId: params.agentId ?? undefined,
      appUserId: params.appUserId ?? undefined,
      appName: params.appName ?? undefined,
      riskContext: params.riskContext ?? undefined,
    });

    return this._requestWithRetry(body, MAX_RETRIES);
  }

  private async _requestWithRetry(
    body: string,
    retriesLeft: number
  ): Promise<CheckResult> {
    try {
      return await this._request(body);
    } catch (err) {
      if (err instanceof AgentGuardNetworkError && retriesLeft > 0) {
        return this._requestWithRetry(body, retriesLeft - 1);
      }
      throw err;
    }
  }

  private async _request(body: string): Promise<CheckResult> {
    const url = `${this.baseUrl}/firewall/execute`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body,
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new AgentGuardNetworkError(
          `Request timed out after ${this.timeoutMs}ms`,
          err
        );
      }
      throw new AgentGuardNetworkError(
        `Network error: ${err instanceof Error ? err.message : String(err)}`,
        err
      );
    } finally {
      clearTimeout(timer);
    }

    if (response.status === 401) {
      throw new AgentGuardAuthError();
    }

    if (!response.ok) {
      let message = `AgentGuard API error (${response.status})`;
      try {
        const json = (await response.json()) as { error?: string };
        if (json.error) message = json.error;
      } catch {
      }
      throw new AgentGuardServerError(response.status, message);
    }

    const json = (await response.json()) as CheckResult;
    return json;
  }
}
