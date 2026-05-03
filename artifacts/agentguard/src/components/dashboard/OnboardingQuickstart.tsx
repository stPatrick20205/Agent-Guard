import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, X, Rocket, Terminal, KeyRound, RefreshCw } from "lucide-react";
import { useRegenerateApiKey } from "@workspace/api-client-react";

const STORAGE_KEY = "ag_onboarding_key";
const DISMISSED_KEY = "ag_onboarding_dismissed";

type Lang = "node" | "python" | "curl";

function buildSnippet(lang: Lang, key: string, baseUrl: string) {
  switch (lang) {
    case "node":
      return `npm install @agentguardorg/node

import { AgentGuard } from "@agentguardorg/node";

const guard = new AgentGuard({
  apiKey: "${key}",
  baseUrl: "${baseUrl}",
});

const result = await guard.check({
  action: "send_email",
  payload: { to: "user@example.com", body: "Hello!" },
});

if (result.decision === "block") {
  throw new Error(result.reason);
}`;
    case "python":
      return `pip install aguard

from agentguard import AgentGuard

guard = AgentGuard(
    api_key="${key}",
    base_url="${baseUrl}",
)

result = guard.check(
    action="send_email",
    payload={"to": "user@example.com", "body": "Hello!"},
)

if result.decision == "block":
    raise Exception(result.reason)`;
    case "curl":
      return `curl -X POST ${baseUrl}/firewall/execute \\
  -H 'Content-Type: application/json' \\
  -d '{
    "apiKey": "${key}",
    "action": "send_email",
    "payload": { "to": "user@example.com", "body": "Hello!" }
  }'`;
  }
}

export function OnboardingQuickstart() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>("node");
  const [copied, setCopied] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const regenerate = useRegenerateApiKey();

  useEffect(() => {
    // Always clear the one-time cookie on mount, regardless of dismiss state,
    // so the plaintext key never lingers in document.cookie longer than needed.
    let cookieKey: string | null = null;
    try {
      const cookieMatch = document.cookie.match(/(?:^|;\s*)ag_new_apikey=([^;]+)/);
      if (cookieMatch) {
        cookieKey = decodeURIComponent(cookieMatch[1]);
        document.cookie = "ag_new_apikey=; Max-Age=0; path=/";
      }
    } catch { /* ignore */ }

    try {
      if (localStorage.getItem(DISMISSED_KEY) === "1") {
        setDismissed(true);
        return;
      }
      if (cookieKey) {
        try { sessionStorage.setItem(STORAGE_KEY, cookieKey); } catch {}
        setApiKey(cookieKey);
        return;
      }
      const k = sessionStorage.getItem(STORAGE_KEY);
      if (k) setApiKey(k);
    } catch {
      // ignore storage errors
    }
  }, []);

  const baseUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api`
      : "https://agent-guard-gatiscinovskis.replit.app/api";

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleDismiss = () => {
    try { localStorage.setItem(DISMISSED_KEY, "1"); } catch {}
    setDismissed(true);
  };

  const handleReveal = () => {
    regenerate.mutate(undefined, {
      onSuccess: (data) => {
        try { sessionStorage.setItem(STORAGE_KEY, data.fullKey); } catch {}
        setApiKey(data.fullKey);
      },
    });
  };

  if (dismissed) return null;

  const displayKey = apiKey ?? "ag_live_••••••••••••••••••••••••";
  const snippet = buildSnippet(lang, displayKey, baseUrl);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="rounded-2xl overflow-hidden relative"
        style={{
          background: "linear-gradient(135deg, hsl(28 91% 54% / 0.06) 0%, hsl(257 55% 57% / 0.06) 100%)",
          border: "1px solid hsl(28 91% 54% / 0.25)",
          boxShadow: "0 0 40px hsl(28 91% 54% / 0.08)",
        }}
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid hsl(28 91% 54% / 0.15)" }}>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, hsl(28 91% 54%), hsl(257 55% 57%))",
                boxShadow: "0 0 20px hsl(28 91% 54% / 0.4)",
              }}>
              <Rocket className="h-4 w-4 text-white" />
            </div>
            <div>
              <div className="font-semibold text-sm text-white">Welcome — you're protected</div>
              <div className="text-xs" style={{ color: "hsl(215 16% 55%)" }}>
                Drop this snippet into your AI app and you're done. No setup, no config.
              </div>
            </div>
          </div>
          <button onClick={handleDismiss}
            className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-white/5 transition-colors"
            aria-label="Dismiss quickstart">
            <X className="h-4 w-4" style={{ color: "hsl(215 16% 55%)" }} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* API key row */}
          <div className="rounded-xl p-3 flex items-center gap-3"
            style={{ background: "hsl(240 20% 6%)", border: "1px solid hsl(240 15% 14%)" }}>
            <KeyRound className="h-4 w-4 flex-shrink-0" style={{ color: "hsl(28 91% 60%)" }} />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] uppercase tracking-wide font-mono" style={{ color: "hsl(215 16% 45%)" }}>
                Your API key {apiKey ? "" : "(hidden — regenerate to reveal)"}
              </div>
              <div className="text-sm font-mono truncate text-white">
                {displayKey}
              </div>
            </div>
            {apiKey ? (
              <button onClick={() => handleCopy(apiKey)}
                className="px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all"
                style={{
                  background: copied ? "hsl(142 71% 45% / 0.15)" : "hsl(28 91% 54% / 0.15)",
                  border: `1px solid ${copied ? "hsl(142 71% 45% / 0.4)" : "hsl(28 91% 54% / 0.35)"}`,
                  color: copied ? "hsl(142 71% 60%)" : "hsl(28 91% 65%)",
                }}>
                {copied ? <><Check className="h-3 w-3" />Copied</> : <><Copy className="h-3 w-3" />Copy key</>}
              </button>
            ) : (
              <button onClick={handleReveal} disabled={regenerate.isPending}
                className="px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
                style={{
                  background: "hsl(28 91% 54% / 0.15)",
                  border: "1px solid hsl(28 91% 54% / 0.35)",
                  color: "hsl(28 91% 65%)",
                }}>
                <RefreshCw className={`h-3 w-3 ${regenerate.isPending ? "animate-spin" : ""}`} />
                Reveal
              </button>
            )}
          </div>

          {/* Language tabs */}
          <div>
            <div className="flex items-center gap-1 mb-2">
              {(["node", "python", "curl"] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold transition-all"
                  style={{
                    background: lang === l ? "hsl(257 55% 57% / 0.18)" : "transparent",
                    color: lang === l ? "hsl(257 55% 75%)" : "hsl(215 16% 55%)",
                    border: `1px solid ${lang === l ? "hsl(257 55% 57% / 0.35)" : "transparent"}`,
                  }}>
                  {l === "node" ? "Node.js" : l === "python" ? "Python" : "cURL"}
                </button>
              ))}
            </div>

            {/* Code block */}
            <div className="relative rounded-xl overflow-hidden"
              style={{ background: "hsl(240 25% 4%)", border: "1px solid hsl(240 15% 12%)" }}>
              <div className="px-4 py-2 flex items-center justify-between"
                style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}>
                <div className="flex items-center gap-2 text-xs font-mono" style={{ color: "hsl(215 16% 50%)" }}>
                  <Terminal className="h-3.5 w-3.5" />
                  {lang === "node" ? "app.js" : lang === "python" ? "app.py" : "terminal"}
                </div>
                <button onClick={() => handleCopy(snippet)}
                  className="px-2 py-1 rounded text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    background: copied ? "hsl(142 71% 45% / 0.15)" : "hsl(240 20% 10%)",
                    color: copied ? "hsl(142 71% 60%)" : "hsl(215 16% 65%)",
                  }}>
                  {copied ? <><Check className="h-3 w-3" />Copied</> : <><Copy className="h-3 w-3" />Copy</>}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto"
                style={{ color: "hsl(215 20% 80%)" }}>
                <code>{snippet}</code>
              </pre>
            </div>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {[
              { n: 1, label: "Copy the snippet" },
              { n: 2, label: "Paste into your app" },
              { n: 3, label: "Watch calls flow in" },
            ].map((s) => (
              <div key={s.n} className="flex items-center gap-2 px-3 py-2 rounded-lg"
                style={{ background: "hsl(240 20% 6%)", border: "1px solid hsl(240 15% 12%)" }}>
                <div className="h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                  style={{ background: "hsl(28 91% 54% / 0.15)", color: "hsl(28 91% 65%)" }}>
                  {s.n}
                </div>
                <span style={{ color: "hsl(215 16% 70%)" }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
