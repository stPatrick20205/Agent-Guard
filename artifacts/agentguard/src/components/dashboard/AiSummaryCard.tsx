import { useEffect, useState } from "react";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

type SummaryState = {
  loading: boolean;
  summary: string | null;
  windowHours: number;
  error: string | null;
};

export function AiSummaryCard() {
  const [state, setState] = useState<SummaryState>({
    loading: true,
    summary: null,
    windowHours: 24,
    error: null,
  });

  const load = () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch("/api/ai/summary", { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Couldn't load summary");
        return r.json() as Promise<{ summary: string; windowHours: number }>;
      })
      .then((data) => setState({ loading: false, summary: data.summary, windowHours: data.windowHours, error: null }))
      .catch(() =>
        setState((s) => ({ ...s, loading: false, error: "Couldn't generate summary right now." }))
      );
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl overflow-hidden p-5"
      style={{
        background:
          "linear-gradient(135deg, hsl(257 55% 57% / 0.08), hsl(28 91% 54% / 0.05))",
        border: "1px solid hsl(257 55% 57% / 0.20)",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: "hsl(257 55% 57% / 0.15)",
            border: "1px solid hsl(257 55% 57% / 0.30)",
          }}
        >
          <Sparkles className="h-4 w-4" style={{ color: "hsl(257 70% 75%)" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: "hsl(257 70% 75%)" }}
              >
                AI Briefing
              </span>
              <span className="text-[10px] uppercase tracking-wider" style={{ color: "hsl(215 16% 45%)" }}>
                last {state.windowHours}h
              </span>
            </div>
            <button
              onClick={load}
              disabled={state.loading}
              className="text-[10px] uppercase tracking-wider hover:text-white transition-colors flex items-center gap-1 disabled:opacity-50"
              style={{ color: "hsl(215 16% 45%)" }}
            >
              <RefreshCw className={`h-3 w-3 ${state.loading ? "animate-spin" : ""}`} />
              refresh
            </button>
          </div>

          {state.loading ? (
            <div className="flex items-center gap-2 text-sm py-1" style={{ color: "hsl(215 16% 55%)" }}>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analysing your activity…
            </div>
          ) : state.error ? (
            <p className="text-sm" style={{ color: "hsl(0 84% 65%)" }}>{state.error}</p>
          ) : (
            <p className="text-sm leading-relaxed" style={{ color: "hsl(210 30% 88%)" }}>
              {state.summary}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
