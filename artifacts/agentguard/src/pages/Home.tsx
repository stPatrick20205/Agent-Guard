import { useState, useRef, useEffect } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import { Link } from "wouter";
import {
  Shield, ArrowRight, Lock, Eye, Zap,
  CheckCircle2, Code2, Terminal,
  AlertTriangle, Bell, Play,
  ShieldAlert, Activity, Key, Filter, Github,
  ArrowUp
} from "lucide-react";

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
  const events = [...TICKER_EVENTS, ...TICKER_EVENTS];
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
          href="https://github.com/agentguardorg/agentguard"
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
                href="https://github.com/agentguardorg/agentguard"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/5"
                style={{ border: "1px solid hsl(240 15% 18%)", color: "hsl(210 20% 80%)" }}
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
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
