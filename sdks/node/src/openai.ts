import type { AgentGuard } from "./client.js";
import type { CheckResult, Decision } from "./types.js";

export interface ProtectToolOptions {
  agentId?: string;
  appUserId?: string;
  appName?: string;
  onBlock?: (decision: CheckResult, args: Record<string, unknown>) => unknown;
  onReview?: (decision: CheckResult, args: Record<string, unknown>) => unknown;
}

export type ToolFn<TArgs extends Record<string, unknown>, TOut> = (
  args: TArgs
) => Promise<TOut> | TOut;

export class AgentGuardBlockedError extends Error {
  readonly decision: CheckResult;
  readonly action: string;
  readonly args: Record<string, unknown>;
  constructor(decision: CheckResult, action: string, args: Record<string, unknown>) {
    super(`AgentGuard blocked action "${action}": ${decision.reason}`);
    this.name = "AgentGuardBlockedError";
    this.decision = decision;
    this.action = action;
    this.args = args;
  }
}

/**
 * Wraps any agent tool function so every invocation is firewall-checked
 * before execution. Works with OpenAI tools, Anthropic tools, LangChain
 * tools, or hand-rolled agent loops — anything that's "the LLM decided to
 * call this function with these args".
 *
 * @example
 * const sendEmail = guard.protectTool("send_email", async ({ to, body }) => {
 *   return await mailer.send({ to, body });
 * });
 */
export function protectTool<TArgs extends Record<string, unknown>, TOut>(
  guard: AgentGuard,
  action: string,
  fn: ToolFn<TArgs, TOut>,
  opts: ProtectToolOptions = {}
): ToolFn<TArgs, TOut> {
  return async (args: TArgs): Promise<TOut> => {
    const decision = await guard.check({
      action,
      payload: args,
      agentId: opts.agentId ?? null,
      appUserId: opts.appUserId ?? null,
      appName: opts.appName ?? null,
    });

    if (decision.decision === "block") {
      if (opts.onBlock) return opts.onBlock(decision, args) as TOut;
      throw new AgentGuardBlockedError(decision, action, args);
    }

    if (decision.decision === "review" && opts.onReview) {
      return opts.onReview(decision, args) as TOut;
    }

    return await fn(args);
  };
}

export interface OpenAIToolCall {
  id?: string;
  type?: string;
  function?: { name?: string; arguments?: string };
}

export interface OpenAIDecoratedToolCall extends OpenAIToolCall {
  agentguard: {
    decision: Decision;
    riskLevel: CheckResult["riskLevel"];
    reason: string;
    promptInjectionDetected: boolean;
    logId: number | null;
  };
}

interface OpenAILike {
  chat: {
    completions: {
      create: (...args: unknown[]) => Promise<unknown>;
    };
  };
}

interface OpenAIChoice {
  message?: {
    tool_calls?: OpenAIToolCall[];
  };
}

interface OpenAICompletion {
  choices?: OpenAIChoice[];
}

/**
 * Drop-in wrapper for the OpenAI Node SDK. Every `chat.completions.create`
 * call is intercepted: any tool_calls returned by the model are run through
 * the firewall in parallel, and an `agentguard` field is attached to each
 * tool_call describing the decision. Your code just checks
 * `toolCall.agentguard.decision` before executing.
 *
 * @example
 * const openai = wrapOpenAI(guard, new OpenAI());
 * const r = await openai.chat.completions.create({...});
 * for (const tc of r.choices[0].message.tool_calls ?? []) {
 *   if (tc.agentguard.decision === "block") continue;
 *   await runTool(tc);
 * }
 */
export function wrapOpenAI<T extends OpenAILike>(guard: AgentGuard, client: T, opts: ProtectToolOptions = {}): T {
  const original = client.chat.completions.create.bind(client.chat.completions);

  client.chat.completions.create = (async (...args: unknown[]) => {
    const result = (await original(...args)) as OpenAICompletion;

    const toolCalls: OpenAIToolCall[] = [];
    for (const choice of result?.choices ?? []) {
      for (const tc of choice?.message?.tool_calls ?? []) {
        toolCalls.push(tc);
      }
    }
    if (toolCalls.length === 0) return result;

    await Promise.all(
      toolCalls.map(async (tc) => {
        const action = tc.function?.name ?? "unknown_tool";
        let payload: Record<string, unknown> = {};
        try {
          payload = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {};
        } catch {
          payload = { _raw: tc.function?.arguments ?? "" };
        }
        try {
          const decision = await guard.check({
            action,
            payload,
            agentId: opts.agentId ?? null,
            appUserId: opts.appUserId ?? null,
            appName: opts.appName ?? null,
          });
          (tc as OpenAIDecoratedToolCall).agentguard = {
            decision: decision.decision,
            riskLevel: decision.riskLevel,
            reason: decision.reason,
            promptInjectionDetected: decision.promptInjectionDetected,
            logId: decision.logId,
          };
        } catch (err) {
          (tc as OpenAIDecoratedToolCall).agentguard = {
            decision: "review",
            riskLevel: "medium",
            reason: `AgentGuard check failed: ${err instanceof Error ? err.message : String(err)}`,
            promptInjectionDetected: false,
            logId: null,
          };
        }
      })
    );

    return result;
  }) as typeof original;

  return client;
}
