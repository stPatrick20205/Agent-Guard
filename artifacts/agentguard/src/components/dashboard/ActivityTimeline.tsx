import { motion } from "framer-motion";
import { Activity, Ban, CheckCircle2, Eye, Clock, ShieldAlert } from "lucide-react";
import { Link } from "wouter";
import type { ActionLog } from "@workspace/api-client-react";

function formatRelativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

const DECISION_STYLES: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  allow: {
    icon: CheckCircle2,
    color: "hsl(142 71% 55%)",
    bg: "hsl(142 71% 45% / 0.10)",
    label: "Allowed",
  },
  block: {
    icon: Ban,
    color: "hsl(0 84% 65%)",
    bg: "hsl(0 84% 60% / 0.10)",
    label: "Blocked",
  },
  review: {
    icon: Eye,
    color: "hsl(45 93% 60%)",
    bg: "hsl(45 93% 47% / 0.10)",
    label: "Review",
  },
};

export function ActivityTimeline({ logs, onSelect }: { logs: ActionLog[]; onSelect?: (log: ActionLog) => void }) {
  if (!logs.length) {
    return (
      <div className="text-center py-12">
        <div
          className="h-10 w-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
          style={{ background: "hsl(240 20% 10%)" }}
        >
          <Activity className="h-5 w-5" style={{ color: "hsl(215 16% 35%)" }} />
        </div>
        <p className="text-sm font-medium" style={{ color: "hsl(215 16% 45%)" }}>
          No activity yet
        </p>
        <p className="text-xs mt-1" style={{ color: "hsl(215 16% 35%)" }}>
          Run the firewall demo or integrate the SDK to see actions here
        </p>
      </div>
    );
  }

  const items = logs.slice(0, 12);

  return (
    <div className="relative px-5 py-4">
      <div
        className="absolute left-[34px] top-6 bottom-6 w-px"
        style={{ background: "linear-gradient(180deg, hsl(240 15% 18%), hsl(240 15% 10%) 70%, transparent)" }}
      />
      <ol className="space-y-3.5">
        {items.map((log, i) => {
          const style = DECISION_STYLES[log.decision] ?? DECISION_STYLES.allow;
          const Icon = style.icon;
          return (
            <motion.li
              key={log.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={onSelect ? () => onSelect(log) : undefined}
              data-testid={`timeline-item-${log.id}`}
              role={onSelect ? "button" : undefined}
              tabIndex={onSelect ? 0 : undefined}
              onKeyDown={onSelect ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(log); } } : undefined}
              className={`relative flex items-start gap-3 group ${onSelect ? "cursor-pointer focus:outline-none" : ""}`}
            >
              <div
                className="relative z-10 h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: "hsl(240 18% 7%)",
                  border: `1px solid ${style.color.replace(")", " / 0.35)")}`,
                  boxShadow: `0 0 0 3px hsl(240 18% 8%), 0 0 12px ${style.color.replace(")", " / 0.15)")}`,
                }}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: style.color }} />
              </div>

              <div
                className="flex-1 min-w-0 rounded-lg p-3 transition-colors group-hover:bg-white/[0.02]"
                style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 12%)" }}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{ background: style.bg, color: style.color }}
                    >
                      {style.label}
                    </span>
                    <span
                      className="text-[10px] font-mono uppercase"
                      style={{ color: "hsl(215 16% 45%)" }}
                    >
                      {log.riskLevel}
                    </span>
                    {log.promptInjectionDetected && (
                      <span
                        className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded"
                        style={{ background: "hsl(0 84% 60% / 0.12)", color: "hsl(0 84% 70%)" }}
                      >
                        <ShieldAlert className="h-2.5 w-2.5" />
                        injection
                      </span>
                    )}
                  </div>
                  <div
                    className="flex items-center gap-1 text-[10px] flex-shrink-0"
                    style={{ color: "hsl(215 16% 38%)" }}
                  >
                    <Clock className="h-2.5 w-2.5" />
                    {formatRelativeTime(log.createdAt)}
                  </div>
                </div>
                <div className="font-mono text-xs truncate" style={{ color: "hsl(210 20% 80%)" }}>
                  {log.action}
                </div>
                <div
                  className="text-[11px] mt-0.5 line-clamp-2"
                  style={{ color: "hsl(215 16% 50%)" }}
                >
                  {log.reason}
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>

      {logs.length > items.length && (
        <div className="mt-4 text-center">
          <Link href="/logs" className="text-xs hover:underline" style={{ color: "hsl(28 91% 60%)" }}>
            View all {logs.length} logs →
          </Link>
        </div>
      )}
    </div>
  );
}
