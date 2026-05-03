import { useState, useRef, useEffect } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import { Link, useLocation } from "wouter";
import { useGetPublicStats, useLogin } from "@workspace/api-client-react";
import {
  Shield, ArrowRight, Lock, Eye, Zap,
  CheckCircle2, Code2, Terminal,
  AlertTriangle, Bell,
  ShieldAlert, Activity, Key, Filter, Github,
  ArrowUp, Loader2, Sparkles
} from "lucide-react";

const DEMO_EMAIL = "demo@agentguard.dev";
const DEMO_PASSWORD = "demopassword123";

function DemoLoginButton({ variant = "hero" }: { variant?: "hero" | "nav" }) {
  const [, setLocation] = useLocation();
  const login = useLogin();

  const handleClick = () => {
    login.mutate(
      { data: { email: DEMO_EMAIL, password: DEMO_PASSWORD } },
      {
        onSuccess: (data) => setLocation(data.user.isAdmin ? "/admin" : "/dashboard"),
        onError: () => setLocation("/login"),
      }
    );
  };

  if (variant === "nav") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={login.isPending}
        data-testid="button-demo-login-nav"
        className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/5 disabled:opacity-60"
        style={{ border: "1px solid hsl(28 91% 54% / 0.35)", color: "hsl(28 91% 65%)" }}
      >
        {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Try Demo
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={login.isPending}
      data-testid="button-demo-login-hero"
      className="h-11 px-7 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all hover:bg-white/5 disabled:opacity-60"
      style={{
        border: "1px solid hsl(28 91% 54% / 0.45)",
        color: "hsl(28 91% 70%)",
        background: "hsl(28 91% 54% / 0.08)",
        boxShadow: "0 0 22px hsl(28 91% 54% / 0.14)",
      }}
    >
      {login.isPending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading demo…
        </>
      ) : (
        <>
          <Sparkles className="h-3.5 w-3.5" />
          Try Live Demo (no signup)
        </>
      )}
    </button>
  );
}

function FadeIn({ children, delay = 0, className = "", from = "bottom" }: {
  children: React.ReactNode; delay?: number; className?: string; from?: "bottom" | "left" | "right" | "none";
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const initial = reduce
    ? { opacity: 0 }
    : from === "bottom" ? { opacity: 0, y: 28 }
    : from === "left" ? { opacity: 0, x: -28 }
    : from === "right" ? { opacity: 0, x: 28 }
    : { opacity: 0 };
  return (
    <motion.div ref={ref} initial={initial} animate={inView ? { opacity: 1, x: 0, y: 0 } : initial}
      transition={{ duration: reduce ? 0.25 : 0.55, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

/* ── Stagger primitives (cascading entrance for grids) ── */
function Stagger({ children, className = "", staggerDelay = 0.08, initialDelay = 0.05 }: {
  children: React.ReactNode; className?: string; staggerDelay?: number; initialDelay?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const variants: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : staggerDelay,
        delayChildren: reduce ? 0 : initialDelay,
      },
    },
  };
  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className = "", from = "bottom" }: {
  children: React.ReactNode; className?: string; from?: "bottom" | "depth";
}) {
  const reduce = useReducedMotion();
  const variants: Variants = reduce
    ? {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.25 } },
      }
    : from === "depth"
    ? {
        hidden: { opacity: 0, y: 32, scale: 0.96 },
        show: {
          opacity: 1, y: 0, scale: 1,
          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        },
      }
    : {
        hidden: { opacity: 0, y: 24 },
        show: {
          opacity: 1, y: 0,
          transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
        },
      };
  return (
    <motion.div variants={variants} className={className}>
      {children}
    </motion.div>
  );
}

/* ── Animated threat-grid canvas ── */
function ThreatGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    type NodeType = "threat" | "safe" | "neutral";
    type Node = { x: number; y: number; vx: number; vy: number; type: NodeType; pulse: number; pulseDir: number };

    const W = () => canvas.getBoundingClientRect().width;
    const H = () => canvas.getBoundingClientRect().height;

    const nodes: Node[] = Array.from({ length: 40 }, () => ({
      x: Math.random() * W(),
      y: Math.random() * H(),
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      type: (Math.random() < 0.18 ? "threat" : Math.random() < 0.40 ? "safe" : "neutral") as NodeType,
      pulse: Math.random(),
      pulseDir: Math.random() > 0.5 ? 1 : -1,
    }));

    let t = 0;
    const draw = () => {
      t += 0.012;
      const w = W(), h = H();
      ctx.clearRect(0, 0, w, h);

      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        n.pulse += 0.022 * n.pulseDir;
        if (n.pulse > 1 || n.pulse < 0) n.pulseDir *= -1;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.14;
            const hot = a.type === "threat" || b.type === "threat";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = hot ? `rgba(239,68,68,${alpha * 1.8})` : `rgba(110,86,207,${alpha})`;
            ctx.lineWidth = hot ? 0.9 : 0.5;
            ctx.stroke();
          }
        }
      }

      nodes.forEach(n => {
        const r = n.type === "threat" ? 4.5 : n.type === "safe" ? 3 : 2.5;
        const [cr, cg, cb] = n.type === "threat" ? [239, 68, 68] : n.type === "safe" ? [110, 86, 207] : [60, 60, 90];
        if (n.type === "threat") {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 5 + n.pulse * 5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239,68,68,${0.18 * n.pulse})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r);
        g.addColorStop(0, `rgba(${cr},${cg},${cb},${0.9 + n.pulse * 0.1})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0.2)`);
        ctx.fillStyle = g;
        ctx.fill();
      });

      const bx = ((Math.sin(t * 0.4) + 1) / 2) * w;
      const bg = ctx.createLinearGradient(bx - 35, 0, bx + 35, 0);
      bg.addColorStop(0, "rgba(245,130,31,0)");
      bg.addColorStop(0.5, "rgba(245,130,31,0.035)");
      bg.addColorStop(1, "rgba(245,130,31,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(bx - 35, 0, 70, h);

      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(rafRef.current); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ── Threat ticker ── */
const TICKER_EVENTS = [
  { decision: "BLOCK", action: "send_email", reason: "Prompt injection detected", type: "block" },
  { decision: "ALLOW", action: "db_query", reason: "Passed all checks", type: "allow" },
  { decision: "BLOCK", action: "api_call", reason: "Sensitive data in payload", type: "block" },
  { decision: "REVIEW", action: "bulk_send", reason: "55 recipients flagged", type: "review" },
  { decision: "ALLOW", action: "read_user", reason: "Within policy limits", type: "allow" },
  { decision: "BLOCK", action: "file_write", reason: "Path traversal attempt", type: "block" },
  { decision: "BLOCK", action: "shell_exec", reason: "Privilege escalation blocked", type: "block" },
  { decision: "ALLOW", action: "search_web", reason: "Safe read-only action", type: "allow" },
  { decision: "REVIEW", action: "payment_init", reason: "Unusual amount flagged", type: "review" },
  { decision: "BLOCK", action: "admin_access", reason: "Access denied by policy", type: "block" },
];

function ThreatTicker() {
  // Pull last 20 anonymised firewall decisions across the whole platform.
  // Refetch every 30s (matches server cache TTL). Falls back to the curated
  // demo events if there's no live data yet (fresh deploy / network error).
  // Generated hook supplies its own queryKey internally, but its exported
  // UseQueryOptions type still demands one. Provide it explicitly to satisfy TS.
  const { data } = useGetPublicStats({
    query: {
      queryKey: ["/api/stats/public"],
      refetchInterval: 30_000,
      staleTime: 30_000,
      retry: 1,
    },
  });

  const liveEvents = (data?.recentEvents ?? [])
    .filter((e) => e.action && e.decision)
    .map((e) => ({
      decision: e.decision.toUpperCase(),
      action: e.action,
      reason: e.reason ?? "Decision recorded",
      type: e.decision === "block" ? "block" : e.decision === "review" ? "review" : "allow",
    }));

  const source = liveEvents.length >= 4 ? liveEvents : TICKER_EVENTS;
  const events = [...source, ...source];
  const clr = (t: string) => t === "block"
    ? { bg: "hsl(0 84% 60% / 0.12)", text: "hsl(0 84% 65%)", border: "hsl(0 84% 60% / 0.20)" }
    : t === "allow"
    ? { bg: "hsl(142 71% 45% / 0.12)", text: "hsl(142 71% 55%)", border: "hsl(142 71% 45% / 0.20)" }
    : { bg: "hsl(45 93% 47% / 0.12)", text: "hsl(45 93% 60%)", border: "hsl(45 93% 47% / 0.20)" };

  return (
    <div className="overflow-hidden py-3"
      style={{ borderTop: "1px solid hsl(240 15% 12%)", borderBottom: "1px solid hsl(240 15% 12%)", background: "hsl(240 25% 4% / 0.9)" }}>
      <div className="flex gap-6 animate-ticker" style={{ width: "max-content" }}>
        {events.map((e, i) => {
          const c = clr(e.type);
          return (
            <div key={i} className="flex items-center gap-2.5 flex-shrink-0">
              <span className="text-xs font-bold font-mono px-2 py-0.5 rounded"
                style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
                {e.decision}
              </span>
              <span className="font-mono text-xs" style={{ color: "hsl(215 16% 55%)" }}>{e.action}</span>
              <span className="text-xs" style={{ color: "hsl(215 16% 35%)" }}>{e.reason}</span>
              <span className="text-xs" style={{ color: "hsl(240 15% 20%)" }}>·</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: ShieldAlert, label: "Prompt Injection Guard", desc: "Intercepts and neutralises injection attacks before they execute in your agent pipeline.", color: "hsl(0 84% 65%)", glow: "hsl(0 84% 60% / 0.10)" },
  { icon: Lock, label: "Least Privilege Enforcement", desc: "Agents only get the permissions they need, scoped to the exact task — no god-mode access.", color: "hsl(257 55% 70%)", glow: "hsl(257 55% 57% / 0.10)" },
  { icon: Eye, label: "Real-Time Threat Analysis", desc: "Every action is scored for risk, intent, and policy compliance before it runs.", color: "hsl(28 91% 65%)", glow: "hsl(28 91% 54% / 0.10)" },
  { icon: Activity, label: "Full Audit Trail", desc: "Every decision — allow, block, or review — is logged with context and reason codes.", color: "hsl(214 85% 65%)", glow: "hsl(214 85% 58% / 0.10)" },
  { icon: Filter, label: "Visual Rule Builder", desc: "Drag-and-drop firewall rules without writing code. Ship secure apps faster.", color: "hsl(142 71% 55%)", glow: "hsl(142 71% 45% / 0.10)" },
  { icon: Key, label: "SDK + API Access", desc: "Python SDK wraps any AI action in 2 lines. REST API for any language or framework.", color: "hsl(45 93% 60%)", glow: "hsl(45 93% 47% / 0.10)" },
];

const SDK_LINES: Array<{ text: string; type: string }> = [
  { text: "import agentguard", type: "import" },
  { text: "", type: "empty" },
  { text: "# Initialise once at startup", type: "comment" },
  { text: 'guard = agentguard.init(api_key="ag_live_••••••••")', type: "str" },
  { text: "", type: "empty" },
  { text: "# Wrap any agent action — one call, full protection", type: "comment" },
  { text: "result = guard.check(", type: "code" },
  { text: '    action="send_email",', type: "str" },
  { text: "    payload={", type: "code" },
  { text: '        "to": user_email,', type: "str" },
  { text: '        "body": agent_output,   # untrusted LLM content', type: "str-comment" },
  { text: "    },", type: "code" },
  { text: '    agent_id="sales-agent-v2",', type: "str" },
  { text: "    app_user_id=current_user.id,", type: "code" },
  { text: ")", type: "code" },
  { text: "", type: "empty" },
  { text: 'if result.decision == "allow":', type: "keyword" },
  { text: "    send_email(user_email, agent_output)", type: "code" },
  { text: "", type: "empty" },
  { text: 'elif result.decision == "block":', type: "keyword" },
  { text: "    # Prompt injection or policy violation caught", type: "comment" },
  { text: '    return {"error": result.reason}', type: "str" },
];

function AnimatedSdkCode() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  const containerVariants: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.045,
        delayChildren: reduce ? 0 : 0.15,
      },
    },
  };
  const lineVariants: Variants = reduce
    ? {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.2 } },
      }
    : {
        hidden: { opacity: 0, x: -10 },
        show: {
          opacity: 1, x: 0,
          transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
        },
      };

  return (
    <pre className="p-6 text-xs font-mono leading-relaxed overflow-x-auto">
      <motion.code
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={inView ? "show" : "hidden"}
        style={{ display: "block" }}
      >
        {SDK_LINES.map((line, i) => (
          <motion.div key={i} variants={lineVariants} className="flex min-h-[1.5em]">
            <span className="select-none w-6 flex-shrink-0 text-right mr-5 leading-[1.75]"
              style={{ color: "hsl(215 16% 22%)" }}>
              {line.text ? i + 1 : ""}
            </span>
            <SdkLine line={line} />
          </motion.div>
        ))}
      </motion.code>
    </pre>
  );
}

function SdkLine({ line }: { line: { text: string; type: string } }) {
  if (!line.text) return <span>{"\n"}</span>;
  if (line.type === "comment") return <span style={{ color: "hsl(215 16% 38%)" }}>{line.text}{"\n"}</span>;
  if (line.type === "import") return <span style={{ color: "hsl(257 55% 72%)" }}>{line.text}{"\n"}</span>;
  if (line.type === "keyword") return (
    <span>
      <span style={{ color: "hsl(257 55% 72%)" }}>{line.text.split(' ')[0]} </span>
      <span style={{ color: "hsl(215 16% 70%)" }}>{line.text.slice(line.text.indexOf(' ') + 1)}</span>
      {"\n"}
    </span>
  );
  if (line.type === "str-comment") {
    const idx = line.text.indexOf("# ");
    return (
      <span>
        <span style={{ color: "hsl(142 71% 58%)" }}>{line.text.slice(0, idx)}</span>
        <span style={{ color: "hsl(215 16% 38%)" }}>{line.text.slice(idx)}</span>
        {"\n"}
      </span>
    );
  }
  if (line.type === "str") {
    const parts = line.text.split(/"([^"]*)"/g);
    return (
      <span>
        {parts.map((p, i) =>
          i % 2 === 1
            ? <span key={i} style={{ color: "hsl(142 71% 58%)" }}>"{p}"</span>
            : <span key={i} style={{ color: "hsl(215 16% 70%)" }}>{p}</span>
        )}
        {"\n"}
      </span>
    );
  }
  return <span style={{ color: "hsl(215 16% 70%)" }}>{line.text}{"\n"}</span>;
}

/* ── Live Protection Log ── */
const LOG_ENTRIES = [
  { label: "Prompt Injection Attempt", outcome: "Blocked", type: "threat" },
  { label: "External API anomaly", outcome: "Stopped", type: "threat" },
  { label: "Unsafe tool call detected", outcome: "Prevented", type: "threat" },
  { label: "Data exfiltration pattern", outcome: "Blocked", type: "threat" },
  { label: "Privilege escalation attempt", outcome: "Blocked", type: "threat" },
  { label: "✅ App status", outcome: "Protected", type: "safe" },
];

function LiveProtectionLog() {
  const [visible, setVisible] = useState(1);
  const [cycleKey, setCycleKey] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) { setVisible(LOG_ENTRIES.length); return; }
    let tid: ReturnType<typeof setTimeout>;
    let current = 1;

    const step = () => {
      current += 1;
      if (current > LOG_ENTRIES.length) {
        tid = setTimeout(() => {
          setVisible(1);
          setCycleKey(k => k + 1);
        }, 2800);
      } else {
        setVisible(current);
        tid = setTimeout(step, 820);
      }
    };

    tid = setTimeout(step, 820);
    return () => clearTimeout(tid);
  }, [cycleKey, reduce]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-xl overflow-hidden w-full max-w-full"
      style={{ background: "hsl(240 25% 4%)", border: "1px solid hsl(240 15% 12%)", boxShadow: "0 0 24px hsl(240 20% 4% / 0.6)" }}>
      <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5"
        style={{ borderBottom: "1px solid hsl(240 15% 10%)", background: "hsl(240 20% 6%)" }}>
        <span className="h-1.5 w-1.5 rounded-full animate-pulse-slow flex-shrink-0" style={{ background: "hsl(142 71% 50%)" }} />
        <span className="text-[11px] sm:text-xs font-mono font-semibold tracking-wider truncate" style={{ color: "hsl(142 71% 55%)" }}>
          LIVE PROTECTION LOG
        </span>
        <span className="ml-auto text-[11px] sm:text-xs font-mono tabular-nums flex-shrink-0" style={{ color: "hsl(215 16% 30%)" }}>
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      <div className="relative px-3 sm:px-4 py-3" key={cycleKey} style={{ height: 210 }}>
        <div className="absolute inset-x-3 sm:inset-x-4 top-3 space-y-1.5">
          {LOG_ENTRIES.slice(0, visible).map((entry, i) => {
            const isSafe = entry.type === "safe";
            return (
              <motion.div
                key={`${cycleKey}-${i}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 sm:gap-3"
              >
                <span className="font-mono text-[11px] sm:text-xs flex-1 min-w-0 break-words" style={{ color: isSafe ? "hsl(215 16% 72%)" : "hsl(215 16% 52%)" }}>
                  {entry.label}
                </span>
                <span className="text-xs font-bold font-mono px-2 py-0.5 rounded flex-shrink-0"
                  style={isSafe
                    ? { background: "hsl(142 71% 45% / 0.15)", color: "hsl(142 71% 58%)", border: "1px solid hsl(142 71% 45% / 0.30)" }
                    : { background: "hsl(0 84% 60% / 0.12)", color: "hsl(0 84% 65%)", border: "1px solid hsl(0 84% 60% / 0.25)" }
                  }>
                  {entry.outcome}
                </span>
              </motion.div>
            );
          })}
        </div>
        <div
          className="absolute left-3 sm:left-4 bottom-2 flex items-center gap-1"
          style={{ visibility: visible < LOG_ENTRIES.length ? "visible" : "hidden" }}
          aria-hidden={visible >= LOG_ENTRIES.length}
        >
          <span className="h-1 w-1 rounded-full animate-pulse" style={{ background: "hsl(28 91% 54%)", animationDelay: "0ms" }} />
          <span className="h-1 w-1 rounded-full animate-pulse" style={{ background: "hsl(28 91% 54%)", animationDelay: "200ms" }} />
          <span className="h-1 w-1 rounded-full animate-pulse" style={{ background: "hsl(28 91% 54%)", animationDelay: "400ms" }} />
        </div>
      </div>
    </div>
  );
}

/* ── Hero install snippet — the "30-second install" story ── */
function HeroInstallSnippet() {
  const [copied, setCopied] = useState(false);
  const snippet = `import { AgentGuard, wrapOpenAI } from "@agentguardorg/node";

const guard = new AgentGuard({ apiKey: process.env.AGENTGUARD_KEY });
const openai = wrapOpenAI(guard, new OpenAI());  // ← that's it`;

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="rounded-xl overflow-hidden"
      style={{
        background: "linear-gradient(135deg, hsl(28 91% 54% / 0.05) 0%, hsl(257 55% 57% / 0.05) 100%)",
        border: "1px solid hsl(28 91% 54% / 0.30)",
        boxShadow: "0 0 32px hsl(28 91% 54% / 0.10)",
      }}>
      <div className="flex items-center justify-between px-3 sm:px-4 py-2"
        style={{ borderBottom: "1px solid hsl(28 91% 54% / 0.18)", background: "hsl(240 25% 4% / 0.6)" }}>
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, hsl(28 91% 54%), hsl(257 55% 57%))" }}>
            <Zap className="h-3 w-3 text-white" />
          </div>
          <span className="text-[11px] sm:text-xs font-mono font-bold tracking-wider uppercase"
            style={{ color: "hsl(28 91% 65%)" }}>
            30-second install · Drop-in for OpenAI
          </span>
        </div>
        <button onClick={handleCopy}
          className="px-2 py-1 rounded text-[11px] font-semibold flex items-center gap-1.5 transition-all"
          style={{
            background: copied ? "hsl(142 71% 45% / 0.18)" : "hsl(240 20% 10%)",
            color: copied ? "hsl(142 71% 60%)" : "hsl(215 16% 70%)",
            border: `1px solid ${copied ? "hsl(142 71% 45% / 0.40)" : "hsl(240 15% 16%)"}`,
          }}>
          {copied ? <><CheckCircle2 className="h-3 w-3" />Copied</> : <><Code2 className="h-3 w-3" />Copy</>}
        </button>
      </div>
      <pre className="px-3 sm:px-4 py-3 text-[11px] sm:text-xs font-mono leading-relaxed overflow-x-auto"
        style={{ background: "hsl(240 25% 4%)", color: "hsl(215 20% 78%)" }}>
        <code>
          <span style={{ color: "hsl(257 55% 72%)" }}>import</span>
          <span> {`{ AgentGuard, wrapOpenAI }`} </span>
          <span style={{ color: "hsl(257 55% 72%)" }}>from</span>
          <span style={{ color: "hsl(142 71% 58%)" }}> "@agentguardorg/node"</span>
          <span>;{"\n\n"}</span>
          <span style={{ color: "hsl(257 55% 72%)" }}>const</span>
          <span> guard = </span>
          <span style={{ color: "hsl(257 55% 72%)" }}>new</span>
          <span> AgentGuard({`{ apiKey: process.env.AGENTGUARD_KEY }`});{"\n"}</span>
          <span style={{ color: "hsl(257 55% 72%)" }}>const</span>
          <span> openai = wrapOpenAI(guard, </span>
          <span style={{ color: "hsl(257 55% 72%)" }}>new</span>
          <span> OpenAI()); </span>
          <span style={{ color: "hsl(215 16% 38%)" }}>{"// ← that's it"}</span>
        </code>
      </pre>
    </div>
  );
}

function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-xl transition-transform hover:scale-105"
      style={{
        background: "hsl(240 25% 8% / 0.92)",
        border: "1px solid hsl(28 91% 54% / 0.35)",
        color: "white",
      }}
    >
      <ArrowUp className="h-4 w-4" />
      Back to top
    </button>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <BackToTopButton />

      {/* ── NAV ── */}
      <div className="fixed top-0 w-full z-50">
        {/* Top install / repo bar */}
        <a
          href="https://github.com/stPatrick20205/Agent-Guard"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full backdrop-blur-xl group"
          style={{
            borderBottom: "1px solid hsl(240 15% 10%)",
            background: "hsl(240 22% 4% / 0.95)",
          }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-center gap-3 text-xs whitespace-nowrap overflow-hidden">
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono uppercase tracking-wider"
              style={{ color: "hsl(215 16% 45%)" }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "hsl(142 71% 50%)" }} />
              Open source
            </span>
            <span className="hidden sm:inline" style={{ color: "hsl(215 16% 25%)" }}>·</span>
            <code className="font-mono px-2.5 py-1 rounded-md" style={{
              background: "hsl(240 18% 7%)",
              border: "1px solid hsl(240 15% 14%)",
              color: "hsl(28 91% 65%)",
            }}>
              <span style={{ color: "hsl(215 16% 50%)" }}>$</span> npm install @agentguardorg/node
            </code>
            <span className="hidden md:inline-flex items-center gap-1.5 group-hover:text-white transition-colors"
              style={{ color: "hsl(215 16% 55%)" }}>
              <Github className="h-3.5 w-3.5" />
              View on GitHub
              <ArrowRight className="h-3 w-3 -translate-x-0.5 group-hover:translate-x-0 transition-transform" />
            </span>
          </div>
        </a>

        {/* Main nav */}
        <header className="w-full backdrop-blur-xl"
          style={{ borderBottom: "1px solid hsl(240 15% 10%)", background: "hsl(240 20% 5% / 0.92)" }}>
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center">
              <img
                src="/logos/agentguard-lockup-white.svg"
                alt="AgentGuard"
                className="h-8 w-auto block"
              />
            </Link>
            <nav className="hidden md:flex items-center gap-8 text-sm" style={{ color: "hsl(215 16% 50%)" }}>
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
              <Link href="/sdk" className="hover:text-white transition-colors">SDK</Link>
            </nav>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com/stPatrick20205/Agent-Guard"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/5"
                style={{ border: "1px solid hsl(240 15% 18%)", color: "hsl(210 20% 80%)" }}
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <DemoLoginButton variant="nav" />
              <Link href="/login" className="text-sm transition-colors hidden sm:block hover:text-white"
                style={{ color: "hsl(215 16% 50%)" }}>
                Log in
              </Link>
              <Link href="/signup">
                <button className="btn-gradient px-4 py-2 rounded-xl text-sm font-semibold">
                  Get Started
                </button>
              </Link>
            </div>
          </div>
        </header>
      </div>

      <main className="pt-[92px]">

        {/* ── HERO ── */}
        <section className="relative min-h-[92vh] flex flex-col justify-center overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-25" />
          <div className="absolute -bottom-32 -left-32 w-[800px] h-[600px] rounded-full blur-[140px] pointer-events-none"
            style={{ background: "radial-gradient(ellipse, hsl(28 91% 54% / 0.16) 0%, transparent 65%)" }} />
          <div className="absolute -top-32 -right-32 w-[800px] h-[600px] rounded-full blur-[140px] pointer-events-none"
            style={{ background: "radial-gradient(ellipse, hsl(257 55% 57% / 0.14) 0%, transparent 65%)" }} />
          {/* Monitoring scan-line sweep — hidden under reduced-motion */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden motion-safe:block motion-reduce:hidden" aria-hidden="true">
            <div className="scanline absolute left-0 right-0 h-[2px]"
              style={{ background: "linear-gradient(90deg, transparent 0%, hsl(257 55% 57% / 0.06) 30%, hsl(28 91% 54% / 0.08) 50%, hsl(257 55% 57% / 0.06) 70%, transparent 100%)" }} />
          </div>
          {/* Soft pulsing monitoring glow at center — static under reduced-motion */}
          <div className="monitoring-glow absolute inset-0 pointer-events-none" aria-hidden="true"
            style={{ background: "radial-gradient(ellipse 70% 50% at 50% 50%, hsl(257 55% 57% / 0.04) 0%, transparent 100%)" }} />

          <div className="relative max-w-6xl mx-auto px-6 py-12 lg:py-14 grid lg:grid-cols-2 gap-12 items-start w-full">
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold mb-5"
                  style={{ background: "hsl(28 91% 54% / 0.10)", border: "1px solid hsl(28 91% 54% / 0.25)", color: "hsl(28 91% 65%)" }}>
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  Built on Replit · 24-hour Buildathon · Free to take
                </div>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
                className="font-display text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] mb-4"
              >
                Secure Every<br />AI Action.{" "}
                <span style={{
                  background: "linear-gradient(90deg, hsl(28 91% 54%) 0%, hsl(257 55% 67%) 100%)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
                }}>Instantly.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.10 }}
                className="text-base leading-relaxed mb-6 max-w-md"
                style={{ color: "hsl(215 16% 55%)" }}
              >
                AgentGuard is a real-time firewall for AI agents. Intercept every action
                before it can leak your data, break your app's logic, or let attackers
                hijack your agent pipeline.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="flex flex-wrap gap-3 mb-6"
              >
                <Link href="/signup">
                  <button className="btn-gradient h-11 px-7 rounded-xl text-sm font-semibold flex items-center gap-2">
                    Start protecting my app in 2 minutes <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
                <DemoLoginButton variant="hero" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.20 }}
                className="mb-5"
              >
                <HeroInstallSnippet />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28 }}
                className="mb-5"
              >
                <LiveProtectionLog />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs"
                style={{ color: "hsl(215 16% 45%)" }}
              >
                {[
                  { t: "Works with Replit", c: "hsl(28 91% 60%)" },
                  { t: "Works with OpenAI / Claude / Gemini", c: "hsl(257 55% 70%)" },
                  { t: "No code required", c: "hsl(28 91% 60%)" },
                ].map(({ t, c }) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: c }} />
                    <span>{t}</span>
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Threat visualiser */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <div className="space-y-3">
                <p className="text-xs font-mono font-semibold tracking-[0.2em] uppercase"
                  style={{ color: "hsl(28 91% 65%)" }}>
                  Where this idea came from
                </p>
                <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight leading-[1.1]">
                  Hear it from Replit's CTO
                </h2>
                <p className="text-sm leading-snug" style={{ color: "hsl(215 16% 62%)" }}>
                  Most AI apps ship without protection. Replit CTO Luis Héctor Chávez
                  explains the shared‑responsibility gap — exactly the problem AgentGuard fills.
                </p>
                <div className="relative rounded-2xl overflow-hidden mt-1" style={{
                  aspectRatio: "16 / 9",
                  background: "hsl(240 25% 4%)",
                  border: "1px solid hsl(240 15% 12%)",
                  boxShadow: "0 0 60px hsl(257 55% 57% / 0.12), 0 0 120px hsl(28 91% 54% / 0.08)"
                }}>
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/F7SUuyh016A?start=2203&rel=0&modestbranding=1"
                    title="Replit CTO Luis Héctor Chávez on securing AI apps"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                    style={{ border: 0 }}
                  />
                </div>
              </div>
            </motion.div>
          </div>

          <div className="w-full">
            <ThreatTicker />
          </div>
        </section>

        {/* ── PROBLEM STATEMENT ── */}
        <section className="py-24" style={{ borderTop: "1px solid hsl(240 15% 10%)" }}>
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="text-center mb-16">
              <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: "hsl(28 91% 60%)" }}>The Problem</span>
              <h2 className="font-display text-3xl font-bold mt-3 mb-4">AI agents are powerful.<br />They're also a massive attack surface.</h2>
              <p className="text-base leading-relaxed max-w-2xl mx-auto" style={{ color: "hsl(215 16% 50%)" }}>
                Every time your AI agent sends an email, queries a database, or calls an API —
                it's executing code on behalf of a user. Prompt injections, policy violations, and privilege escalation
                happen in milliseconds. Most apps have zero runtime protection.
              </p>
            </FadeIn>
            <Stagger className="grid md:grid-cols-3 gap-5" staggerDelay={0.10}>
              {[
                { icon: AlertTriangle, title: "Prompt Injections", stat: "1 in 4", desc: "AI apps tested in the wild contain exploitable injection vectors.", color: "hsl(0 84% 65%)" },
                { icon: Zap, title: "God-Mode Access", stat: "83%", desc: "AI agents default to over-privileged access — most can do far more than they should.", color: "hsl(28 91% 65%)" },
                { icon: Eye, title: "Zero Visibility", stat: "0 logs", desc: "Most teams have no audit trail of what their AI agents actually did in production.", color: "hsl(257 55% 70%)" },
              ].map((item) => (
                <StaggerItem key={item.title}>
                  <div className="p-6 rounded-2xl text-center"
                    style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 12%)" }}>
                    <div className="h-12 w-12 rounded-xl mx-auto mb-4 flex items-center justify-center"
                      style={{ background: item.color.replace(")", " / 0.10)"), border: `1px solid ${item.color.replace(")", " / 0.20)")}` }}>
                      <item.icon className="h-5 w-5" style={{ color: item.color }} />
                    </div>
                    <div className="font-display text-4xl font-bold mb-2" style={{ color: item.color }}>{item.stat}</div>
                    <div className="font-semibold text-sm mb-2 text-white">{item.title}</div>
                    <p className="text-xs leading-relaxed" style={{ color: "hsl(215 16% 48%)" }}>{item.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ── 6 FEATURES ── */}
        <section id="features" style={{ borderTop: "1px solid hsl(240 15% 10%)" }} className="py-24">
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="text-center mb-14">
              <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: "hsl(257 55% 70%)" }}>Protection Suite</span>
              <h2 className="font-display text-3xl font-bold mt-3 mb-3">Six layers of AI security</h2>
              <p style={{ color: "hsl(215 16% 50%)" }}>Works with Claude, GPT-4, Gemini, Llama — any model, any framework.</p>
            </FadeIn>
            <Stagger className="grid md:grid-cols-2 lg:grid-cols-3 gap-4" staggerDelay={0.07}>
              {FEATURES.map((f) => (
                <StaggerItem key={f.label}>
                  <div className="group p-6 rounded-xl h-full cursor-default transition-all duration-200"
                    style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 12%)" }}
                    onMouseEnter={e => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.borderColor = f.color.replace(")", " / 0.30)");
                      el.style.boxShadow = `0 0 30px ${f.glow}`;
                      el.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={e => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.borderColor = "hsl(240 15% 12%)";
                      el.style.boxShadow = "none";
                      el.style.transform = "none";
                    }}>
                    <div className="h-10 w-10 rounded-xl mb-4 flex items-center justify-center"
                      style={{ background: f.glow, border: `1px solid ${f.color.replace(")", " / 0.22)")}` }}>
                      <f.icon className="h-5 w-5" style={{ color: f.color }} />
                    </div>
                    <h3 className="font-display font-semibold text-sm mb-2 text-white">{f.label}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: "hsl(215 16% 48%)" }}>{f.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" style={{ borderTop: "1px solid hsl(240 15% 10%)", background: "hsl(240 25% 4%)" }} className="py-24">
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="text-center mb-14">
              <h2 className="font-display text-3xl font-bold mb-3">Up and running in 2 minutes</h2>
              <p style={{ color: "hsl(215 16% 50%)" }}>One package. Four steps. Real protection.</p>
            </FadeIn>
            <Stagger className="grid md:grid-cols-4 gap-6 mb-16" staggerDelay={0.10}>
              {[
                { n: "01", title: "Sign up free", desc: "Create your workspace and get an API key instantly.", color: "hsl(28 91% 54%)" },
                { n: "02", title: "Install SDK", desc: "pip install agentguard — no infra, no config files.", color: "hsl(257 55% 57%)" },
                { n: "03", title: "Wrap actions", desc: "Route agent actions through guard.check() before running.", color: "hsl(28 91% 54%)" },
                { n: "04", title: "Monitor live", desc: "Every decision logged, explained, visible in your dashboard.", color: "hsl(257 55% 57%)" },
              ].map((step) => (
                <StaggerItem key={step.n}>
                  <div className="text-center">
                    <div className="font-display text-5xl font-bold mb-4 font-mono" style={{ color: step.color, opacity: 0.22 }}>{step.n}</div>
                    <h3 className="font-semibold text-sm mb-2 text-white">{step.title}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: "hsl(215 16% 45%)" }}>{step.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            {/* SDK code block */}
            <FadeIn className="max-w-2xl mx-auto">
              <div className="rounded-2xl overflow-hidden"
                style={{ border: "1px solid hsl(240 15% 14%)", background: "#080a10", boxShadow: "0 0 60px hsl(240 20% 4% / 0.8)" }}>
                <div className="flex items-center gap-2 px-5 py-3"
                  style={{ borderBottom: "1px solid hsl(240 15% 10%)", background: "hsl(240 20% 7%)" }}>
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full" style={{ background: "hsl(0 84% 60% / 0.7)" }} />
                    <div className="h-3 w-3 rounded-full" style={{ background: "hsl(45 93% 47% / 0.7)" }} />
                    <div className="h-3 w-3 rounded-full" style={{ background: "hsl(142 71% 45% / 0.7)" }} />
                  </div>
                  <Code2 className="h-3.5 w-3.5 ml-2" style={{ color: "hsl(215 16% 35%)" }} />
                  <span className="text-xs font-mono" style={{ color: "hsl(215 16% 35%)" }}>agent.py</span>
                </div>
                <AnimatedSdkCode />
              </div>
              <div className="mt-4 flex items-center justify-center gap-3 text-xs" style={{ color: "hsl(215 16% 40%)" }}>
                <Terminal className="h-3.5 w-3.5" />
                <code className="px-2 py-0.5 rounded font-mono"
                  style={{ background: "hsl(240 20% 8%)", border: "1px solid hsl(240 15% 14%)" }}>
                  pip install agentguard
                </code>
                <span>·</span>
                <span>No infrastructure required</span>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section style={{ borderTop: "1px solid hsl(240 15% 10%)" }} className="py-28">
          <div className="max-w-2xl mx-auto px-6 text-center">
            <FadeIn className="space-y-7">
              <div className="h-14 w-14 rounded-2xl mx-auto flex items-center justify-center glow-orange"
                style={{ background: "hsl(28 91% 54% / 0.12)", border: "1px solid hsl(28 91% 54% / 0.25)" }}>
                <Shield className="h-7 w-7 text-primary" />
              </div>
              <h2 className="font-display text-4xl font-bold tracking-tight">Ready to protect<br />your AI app?</h2>
              <p className="text-lg" style={{ color: "hsl(215 16% 50%)" }}>Free to take. Open source. 2-minute setup.</p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href="/signup">
                  <button className="btn-gradient h-12 px-10 rounded-xl font-semibold flex items-center gap-2">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
                <a
                  href="https://github.com/stPatrick20205/Agent-Guard"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <button className="h-12 px-7 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all hover:bg-white/5"
                    style={{ border: "1px solid hsl(240 15% 18%)", color: "hsl(210 20% 80%)" }}>
                    <Github className="h-4 w-4" />
                    View on GitHub
                  </button>
                </a>
              </div>
            </FadeIn>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid hsl(240 15% 10%)", background: "hsl(240 25% 4%)" }} className="py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-display font-bold">
            <div className="h-6 w-6 rounded-md flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #c45e0a, #F5821F)" }}>
              <Shield className="h-3.5 w-3.5 text-white" />
            </div>
            AgentGuard
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold px-4 py-1.5 rounded-full"
            style={{ border: "1px solid hsl(28 91% 54% / 0.2)", background: "hsl(28 91% 54% / 0.06)", color: "hsl(28 91% 60%)" }}>
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Built in 24h · Replit Buildathon
          </div>
          <p className="text-xs" style={{ color: "hsl(215 16% 35%)" }}>Free to take · Open source · Just protection</p>
        </div>
      </footer>
    </div>
  );
}
