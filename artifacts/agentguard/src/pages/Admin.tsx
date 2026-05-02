import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Building2, Activity, Ban, ShieldAlert, TrendingUp,
  Loader2, UserPlus, Clock, Zap, Crown, ChevronRight, Boxes, AppWindow,
} from "lucide-react";
import { useGetMe, useGetAdminStats, useGetAdminRecentEvents, useGetAdminWorkspaces, useGetAdminBreakdown } from "@workspace/api-client-react";

const CATEGORY_META: Record<string, { label: string; accent: string; icon: string }> = {
  support: { label: "Customer Support", accent: "214 85% 60%", icon: "🎧" },
  coding: { label: "Coding & DevTools", accent: "257 55% 65%", icon: "⌨️" },
  email: { label: "Email & Outreach", accent: "0 84% 65%", icon: "✉️" },
  data: { label: "Data & Analytics", accent: "142 71% 55%", icon: "📊" },
  content: { label: "Content & Writing", accent: "45 93% 60%", icon: "✍️" },
  automation: { label: "Automation", accent: "28 91% 60%", icon: "⚡" },
  general: { label: "General Purpose", accent: "215 16% 60%", icon: "🛡" },
  uncategorized: { label: "Uncategorized", accent: "215 10% 40%", icon: "•" },
};
function catMeta(c: string) {
  return CATEGORY_META[c] ?? { label: c, accent: "215 16% 50%", icon: "•" };
}
import { useLocation } from "wouter";

function formatRelativeTime(iso: string | Date | null) {
  if (!iso) return "—";
  const t = typeof iso === "string" ? new Date(iso).getTime() : iso.getTime();
  const diff = Date.now() - t;
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function StatCard({ label, value, sub, accent, icon: Icon, delay }: {
  label: string; value: number | string; sub?: string;
  accent: string; icon: React.ElementType; delay: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <div className="relative p-5 rounded-2xl overflow-hidden h-full"
        style={{
          background: "hsl(240 18% 8%)",
          border: `1px solid ${accent} / 0.25)`.replace("/ 0.25)", "/ 0.25)"),
          boxShadow: `inset 0 0 0 1px hsl(${accent} / 0.20), 0 0 24px hsl(${accent} / 0.08)`,
        }}>
        <div className="flex items-start justify-between mb-3">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ background: `hsl(${accent} / 0.10)`, border: `1px solid hsl(${accent} / 0.25)` }}>
            <Icon className="h-4 w-4" style={{ color: `hsl(${accent})` }} />
          </div>
        </div>
        <div className="font-display text-3xl font-bold tabular-nums text-white">
          {typeof value === "number" ? value.toLocaleString() : value}
        </div>
        <div className="text-sm mt-1" style={{ color: "hsl(215 16% 55%)" }}>{label}</div>
        {sub && <div className="text-xs mt-0.5" style={{ color: "hsl(215 16% 38%)" }}>{sub}</div>}
      </div>
    </motion.div>
  );
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { data: me, isLoading: meLoading } = useGetMe();

  const { data: stats } = useGetAdminStats({
    query: { refetchInterval: 5000, queryKey: ["/api/admin/stats"] as const },
  });
  const { data: events } = useGetAdminRecentEvents({
    query: { refetchInterval: 5000, queryKey: ["/api/admin/recent-events"] as const },
  });
  const { data: workspaces } = useGetAdminWorkspaces({
    query: { refetchInterval: 15000, queryKey: ["/api/admin/workspaces"] as const },
  });
  const { data: breakdown } = useGetAdminBreakdown({
    query: { refetchInterval: 10000, queryKey: ["/api/admin/breakdown"] as const },
  });
  const maxCategoryCalls = Math.max(1, ...(breakdown?.byCategory?.map((c) => c.calls) ?? [1]));

  // Forbid non-admins
  useEffect(() => {
    if (!meLoading && me && !me.user.isAdmin) setLocation("/dashboard");
  }, [me, meLoading, setLocation]);

  if (meLoading || !me) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!me.user.isAdmin) return null;

  const STAT_CARDS = stats ? [
    { label: "Total Users", value: stats.totalUsers, sub: `+${stats.signupsThisWeek} this week`, accent: "257 55% 60%", icon: Users, delay: 0 },
    { label: "Workspaces", value: stats.totalWorkspaces, sub: `${stats.activeWorkspaces} active (7d)`, accent: "214 85% 60%", icon: Building2, delay: 0.05 },
    { label: "Signups Today", value: stats.signupsToday, sub: "last 24h", accent: "142 71% 50%", icon: UserPlus, delay: 0.1 },
    { label: "Total Calls", value: stats.totalCalls, sub: `${stats.callsToday} today`, accent: "28 91% 58%", icon: Activity, delay: 0.15 },
    { label: "Calls / Hour", value: stats.callsLastHour, sub: "last 60 min", accent: "45 93% 55%", icon: TrendingUp, delay: 0.2 },
    { label: "Total Blocks", value: stats.totalBlocks, sub: "threats stopped", accent: "0 84% 62%", icon: Ban, delay: 0.25 },
    { label: "Injections Caught", value: stats.totalInjections, sub: "prompt injections", accent: "0 84% 70%", icon: ShieldAlert, delay: 0.3 },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Crown className="h-4 w-4" style={{ color: "hsl(28 91% 60%)" }} />
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "hsl(28 91% 60%)" }}>
              Platform Owner
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">Mission Control</h1>
          <p className="text-sm mt-0.5" style={{ color: "hsl(215 16% 45%)" }}>
            Live view across every AgentGuard customer
          </p>
        </div>
        <div className="self-start flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{ background: "hsl(257 55% 57% / 0.10)", border: "1px solid hsl(257 55% 57% / 0.25)", color: "hsl(257 55% 70%)" }}>
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
          Live · refreshes every 5s
        </div>
      </div>

      {/* Stat grid */}
      {!stats ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {STAT_CARDS.map((c) => <StatCard key={c.label} {...c} />)}
        </div>
      )}

      {/* Live feeds — signups + blocks */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Recent signups */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
          <div className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center"
                style={{ background: "hsl(142 71% 50% / 0.12)", border: "1px solid hsl(142 71% 50% / 0.25)" }}>
                <UserPlus className="h-4 w-4" style={{ color: "hsl(142 71% 60%)" }} />
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Recent Signups</div>
                <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>New customers as they join</div>
              </div>
            </div>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {events?.recentSignups?.length ? (
              <ul>
                <AnimatePresence>
                  {events.recentSignups.map((s, i) => (
                    <motion.li
                      key={s.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="px-5 py-3 flex items-center justify-between gap-3"
                      style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-white font-medium truncate">{s.email}</div>
                        <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>
                          {new Date(s.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs flex-shrink-0" style={{ color: "hsl(215 16% 50%)" }}>
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(s.createdAt)}
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : (
              <div className="text-center py-10 text-sm" style={{ color: "hsl(215 16% 40%)" }}>
                No signups yet
              </div>
            )}
          </div>
        </div>

        {/* Biggest blocks */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
          <div className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center"
                style={{ background: "hsl(0 84% 60% / 0.12)", border: "1px solid hsl(0 84% 60% / 0.25)" }}>
                <Ban className="h-4 w-4" style={{ color: "hsl(0 84% 65%)" }} />
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Biggest Saves</div>
                <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>Recent blocks across the platform</div>
              </div>
            </div>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {events?.recentBlocks?.length ? (
              <ul>
                <AnimatePresence>
                  {events.recentBlocks.map((b, i) => (
                    <motion.li
                      key={b.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="px-5 py-3"
                      style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="badge-block px-1.5 py-0.5 rounded text-[10px] font-bold font-mono">
                            BLOCK
                          </span>
                          <span className="font-mono text-xs truncate" style={{ color: "hsl(215 16% 70%)" }}>
                            {b.action}
                          </span>
                          {b.promptInjectionDetected && (
                            <span className="text-[10px] font-bold uppercase" style={{ color: "hsl(0 84% 65%)" }}>
                              injection
                            </span>
                          )}
                        </div>
                        <span className="text-xs flex-shrink-0" style={{ color: "hsl(215 16% 40%)" }}>
                          {formatRelativeTime(b.createdAt)}
                        </span>
                      </div>
                      <div className="text-xs truncate" style={{ color: "hsl(215 16% 55%)" }}>
                        {b.reason}
                      </div>
                      <div className="text-[11px] mt-1" style={{ color: "hsl(215 16% 38%)" }}>
                        workspace · <span style={{ color: "hsl(28 91% 60%)" }}>{b.workspaceName}</span>
                        {b.appName && <> · {b.appName}</>}
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : (
              <div className="text-center py-10 text-sm" style={{ color: "hsl(215 16% 40%)" }}>
                No blocks yet — your customers' agents are behaving
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live ticker — every call across the platform */}
      {events?.recentCalls && events.recentCalls.length > 0 && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
          <div className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center"
                style={{ background: "hsl(257 55% 57% / 0.12)", border: "1px solid hsl(257 55% 57% / 0.25)" }}>
                <Zap className="h-4 w-4" style={{ color: "hsl(257 55% 70%)" }} />
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Live Activity Stream</div>
                <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>Every firewall decision, all customers</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono font-semibold" style={{ color: "hsl(142 71% 55%)" }}>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />LIVE
            </div>
          </div>
          <div className="overflow-hidden">
            <div className="flex gap-3 animate-ticker py-3 px-5" style={{ width: "200%" }}>
              {[...events.recentCalls, ...events.recentCalls].map((c, i) => (
                <div key={`${c.id}-${i}`} className="flex items-center gap-2 px-3 py-1.5 rounded-md flex-shrink-0"
                  style={{ background: "hsl(240 20% 7%)", border: "1px solid hsl(240 15% 12%)" }}>
                  <span className={`text-xs font-bold font-mono ${
                    c.decision === "block" ? "text-red-400" : c.decision === "allow" ? "text-emerald-400" : "text-amber-400"
                  }`}>{c.decision.toUpperCase()}</span>
                  <span className="text-xs font-mono" style={{ color: "hsl(215 16% 60%)" }}>{c.action}</span>
                  <span className="text-xs" style={{ color: "hsl(215 16% 40%)" }}>·</span>
                  <span className="text-xs" style={{ color: "hsl(28 91% 60%)" }}>{c.workspaceName}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* By Category + Top Apps */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* By Category */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
          <div className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center"
                style={{ background: "hsl(257 55% 57% / 0.12)", border: "1px solid hsl(257 55% 57% / 0.25)" }}>
                <Boxes className="h-4 w-4" style={{ color: "hsl(257 55% 70%)" }} />
              </div>
              <div>
                <div className="font-semibold text-sm text-white">By Agent Category</div>
                <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>What kinds of AI apps run on AgentGuard</div>
              </div>
            </div>
          </div>
          <div className="p-5 space-y-3">
            {breakdown?.byCategory?.length ? breakdown.byCategory.map((c, i) => {
              const meta = catMeta(c.category);
              const pct = (c.calls / maxCategoryCalls) * 100;
              return (
                <motion.div key={c.category}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base leading-none">{meta.icon}</span>
                      <span className="text-sm font-medium text-white">{meta.label}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                        style={{ background: `hsl(${meta.accent} / 0.10)`, color: `hsl(${meta.accent})`, border: `1px solid hsl(${meta.accent} / 0.25)` }}>
                        {c.workspaces} {c.workspaces === 1 ? "ws" : "ws"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                      <span style={{ color: "hsl(215 16% 60%)" }}>{c.calls.toLocaleString()} calls</span>
                      {c.blocks > 0 && (
                        <span style={{ color: "hsl(0 84% 65%)" }}>{c.blocks} blocked</span>
                      )}
                    </div>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "hsl(240 15% 11%)" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.04 }}
                      className="h-full"
                      style={{ background: `linear-gradient(90deg, hsl(${meta.accent}) 0%, hsl(${meta.accent} / 0.5) 100%)` }}
                    />
                  </div>
                </motion.div>
              );
            }) : (
              <div className="text-center py-8 text-sm" style={{ color: "hsl(215 16% 40%)" }}>
                No categorized workspaces yet
              </div>
            )}
          </div>
        </div>

        {/* Top Apps */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
          <div className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center"
                style={{ background: "hsl(28 91% 58% / 0.12)", border: "1px solid hsl(28 91% 58% / 0.25)" }}>
                <AppWindow className="h-4 w-4" style={{ color: "hsl(28 91% 60%)" }} />
              </div>
              <div>
                <div className="font-semibold text-sm text-white">Top Apps</div>
                <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>Most active apps across the platform</div>
              </div>
            </div>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {breakdown?.byApp?.length ? (
              <ul>
                {breakdown.byApp.map((a, i) => {
                  const meta = catMeta(a.category ?? "uncategorized");
                  return (
                    <motion.li key={`${a.appName}-${i}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="px-5 py-3 flex items-center justify-between gap-3"
                      style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm leading-none">{meta.icon}</span>
                          <span className="font-medium text-white truncate">{a.appName}</span>
                        </div>
                        <div className="text-[11px] mt-0.5 flex items-center gap-2" style={{ color: "hsl(215 16% 45%)" }}>
                          <span style={{ color: `hsl(${meta.accent})` }}>{meta.label}</span>
                          <span>·</span>
                          <span>last call {formatRelativeTime(a.lastActivityAt)}</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-mono tabular-nums text-white">
                          {a.calls.toLocaleString()}
                        </div>
                        {a.blocks > 0 && (
                          <div className="text-[11px] font-mono tabular-nums" style={{ color: "hsl(0 84% 65%)" }}>
                            {a.blocks} blocked
                          </div>
                        )}
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-center py-10 text-sm" style={{ color: "hsl(215 16% 40%)" }}>
                No app activity yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* All workspaces */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
        <div className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center"
              style={{ background: "hsl(214 85% 58% / 0.12)", border: "1px solid hsl(214 85% 58% / 0.25)" }}>
              <Building2 className="h-4 w-4" style={{ color: "hsl(214 85% 65%)" }} />
            </div>
            <div>
              <div className="font-semibold text-sm text-white">All Workspaces</div>
              <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>Sorted by usage · top 100</div>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid hsl(240 15% 12%)" }}>
                {["Workspace", "Owner", "Calls", "Blocked", "Last Activity", "Joined"].map((h) => (
                  <th key={h} className="text-left px-5 py-2.5 text-[10px] font-bold tracking-widest uppercase"
                    style={{ color: "hsl(215 16% 38%)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {workspaces?.workspaces?.length ? workspaces.workspaces.map((w) => (
                <tr key={w.workspaceId} className="hover:bg-white/[0.02]"
                  style={{ borderBottom: "1px solid hsl(240 15% 9%)" }}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{w.workspaceName}</span>
                      {w.isAdmin && (
                        <Crown className="h-3 w-3" style={{ color: "hsl(28 91% 60%)" }} />
                      )}
                      {w.appCategory && (() => {
                        const m = catMeta(w.appCategory);
                        return (
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                            style={{ background: `hsl(${m.accent} / 0.10)`, color: `hsl(${m.accent})`, border: `1px solid hsl(${m.accent} / 0.25)` }}>
                            {m.icon} {m.label}
                          </span>
                        );
                      })()}
                    </div>
                    {w.appName && (
                      <div className="text-xs" style={{ color: "hsl(215 16% 45%)" }}>{w.appName}</div>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs font-mono" style={{ color: "hsl(215 16% 60%)" }}>
                    {w.ownerEmail}
                  </td>
                  <td className="px-5 py-3 tabular-nums font-mono" style={{ color: "hsl(215 16% 70%)" }}>
                    {w.totalCalls.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 tabular-nums font-mono">
                    <span style={{ color: w.blockedCalls > 0 ? "hsl(0 84% 65%)" : "hsl(215 16% 40%)" }}>
                      {w.blockedCalls.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs" style={{ color: "hsl(215 16% 50%)" }}>
                    {formatRelativeTime(w.lastActivityAt)}
                  </td>
                  <td className="px-5 py-3 text-xs" style={{ color: "hsl(215 16% 45%)" }}>
                    {new Date(w.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-sm" style={{ color: "hsl(215 16% 40%)" }}>
                    No workspaces yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
