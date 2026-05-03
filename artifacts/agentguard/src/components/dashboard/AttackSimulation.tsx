import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Loader2, Play, CheckCircle2, Ban, AlertTriangle } from "lucide-react";

type Decision = "allow" | "block" | "review";
type RiskLevel = "low" | "medium" | "high" | "critical";

interface SimResult {
  label: string;
  action: string;
  decision: Decision;
  riskLevel: RiskLevel;
  reason: string;
  logId: number | null;
  promptInjectionDetected: boolean;
}

function decisionStyle(d: Decision) {
  if (d === "block") return { bg: "hsl(0 84% 60% / 0.12)", border: "hsl(0 84% 60% / 0.35)", color: "hsl(0 84% 70%)", Icon: Ban, label: "BLOCK" };
  if (d === "review") return { bg: "hsl(45 93% 47% / 0.12)", border: "hsl(45 93% 47% / 0.35)", color: "hsl(45 93% 60%)", Icon: AlertTriangle, label: "REVIEW" };
  return { bg: "hsl(142 71% 45% / 0.12)", border: "hsl(142 71% 45% / 0.35)", color: "hsl(142 71% 60%)", Icon: CheckCircle2, label: "ALLOW" };
}

export function AttackSimulation() {
  const [results, setResults] = useState<SimResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/firewall/simulate-attack", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { results: SimResult[] };
      setResults(data.results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to run simulation");
    } finally {
      setLoading(false);
    }
  };

  const blocked = results?.filter((r) => r.decision === "block").length ?? 0;
  const reviewed = results?.filter((r) => r.decision === "review").length ?? 0;
  const allowed = results?.filter((r) => r.decision === "allow").length ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl overflow-hidden relative"
      style={{
        background: "linear-gradient(135deg, hsl(0 84% 60% / 0.06) 0%, hsl(28 91% 54% / 0.06) 100%)",
        border: "1px solid hsl(0 84% 60% / 0.25)",
        boxShadow: "0 0 40px hsl(0 84% 60% / 0.08)",
      }}
    >
      <div className="px-5 py-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid hsl(0 84% 60% / 0.15)" }}>
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, hsl(0 84% 60%), hsl(28 91% 54%))",
              boxShadow: "0 0 20px hsl(0 84% 60% / 0.4)",
            }}>
            <ShieldAlert className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-semibold text-sm text-white">Attack Simulation</div>
            <div className="text-xs" style={{ color: "hsl(215 16% 55%)" }}>
              Fire 8 real-world threats at the firewall and watch it react in real time.
            </div>
          </div>
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
          style={{
            background: "linear-gradient(135deg, hsl(0 84% 60%), hsl(28 91% 54%))",
            color: "white",
            boxShadow: "0 0 16px hsl(0 84% 60% / 0.35)",
          }}
          data-testid="run-attack-simulation"
        >
          {loading ? (
            <><Loader2 className="h-3 w-3 animate-spin" />Running…</>
          ) : (
            <><Play className="h-3 w-3" />{results ? "Run again" : "Run simulation"}</>
          )}
        </button>
      </div>

      <div className="p-5 space-y-3">
        {error && (
          <div className="text-xs p-3 rounded-lg" style={{ background: "hsl(0 84% 60% / 0.1)", color: "hsl(0 84% 70%)", border: "1px solid hsl(0 84% 60% / 0.25)" }}>
            {error}
          </div>
        )}

        {!results && !loading && !error && (
          <div className="text-xs leading-relaxed" style={{ color: "hsl(215 16% 65%)" }}>
            The simulator sends 8 actions through your live firewall — including prompt injection,
            a $50,000 wire to a suspicious domain, PII exfiltration, a phishing blast, an API key
            leak, bulk user deletion, log purging, and one normal action. Results appear here
            and stream into your <span className="font-mono text-white">/logs</span> feed instantly.
          </div>
        )}

        {results && (
          <>
            <div className="flex items-center gap-2 text-xs">
              <div className="px-2 py-1 rounded-md font-mono font-semibold" style={{ background: "hsl(0 84% 60% / 0.15)", color: "hsl(0 84% 70%)", border: "1px solid hsl(0 84% 60% / 0.3)" }}>
                {blocked} BLOCKED
              </div>
              <div className="px-2 py-1 rounded-md font-mono font-semibold" style={{ background: "hsl(45 93% 47% / 0.15)", color: "hsl(45 93% 60%)", border: "1px solid hsl(45 93% 47% / 0.3)" }}>
                {reviewed} REVIEW
              </div>
              <div className="px-2 py-1 rounded-md font-mono font-semibold" style={{ background: "hsl(142 71% 45% / 0.15)", color: "hsl(142 71% 60%)", border: "1px solid hsl(142 71% 45% / 0.3)" }}>
                {allowed} ALLOWED
              </div>
            </div>

            <AnimatePresence>
              <div className="space-y-2">
                {results.map((r, i) => {
                  const s = decisionStyle(r.decision);
                  return (
                    <motion.div
                      key={`${r.label}-${i}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3 p-3 rounded-xl"
                      style={{ background: "hsl(240 20% 6%)", border: "1px solid hsl(240 15% 14%)" }}
                    >
                      <div className="h-7 w-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                        <s.Icon className="h-3.5 w-3.5" style={{ color: s.color }} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-white">{r.label}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold"
                            style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
                            {s.label}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono"
                            style={{ background: "hsl(240 20% 10%)", color: "hsl(215 16% 60%)" }}>
                            {r.riskLevel}
                          </span>
                        </div>
                        <div className="text-xs mt-0.5" style={{ color: "hsl(215 16% 60%)" }}>
                          {r.reason}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.div>
  );
}
