import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Shield, ArrowRight, Lock, Eye, Zap, Database,
  CheckCircle2, Code2, Terminal, ChevronRight,
  AlertTriangle, Cpu, GitBranch, Globe, Layers,
  Sparkles, Bell, Play
} from "lucide-react";

function FadeIn({ children, delay = 0, className = "", from = "bottom" }: {
  children: React.ReactNode; delay?: number; className?: string; from?: "bottom" | "left" | "right" | "none";
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const initial = from === "bottom" ? { opacity: 0, y: 28 } : from === "left" ? { opacity: 0, x: -28 } : from === "right" ? { opacity: 0, x: 28 } : { opacity: 0 };
  return (
    <motion.div ref={ref} initial={initial} animate={inView ? { opacity: 1, x: 0, y: 0 } : initial}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

const TERMINAL_LINES = [
  { prompt: "$ ", text: "pip install agentguard", color: "text-slate-300" },
  { prompt: "", text: "✓ AgentGuard 1.0.0 installed", color: "text-green-400" },
  { prompt: ">>> ", text: 'guard = agentguard.init("ag_live_...")', color: "text-slate-300" },
  { prompt: ">>> ", text: 'result = guard.check("send_email", payload)', color: "text-slate-300" },
  { prompt: "", text: '# Decision: BLOCK', color: "text-red-400" },
  { prompt: "", text: '# Reason: Prompt injection detected', color: "text-red-400/70" },
  { prompt: "▋", text: "", color: "text-orange-400 animate-blink" },
];

const ATTACK_FEED = [
  { decision: "BLOCK", action: "send_email", reason: "Prompt injection", risk: "critical", ago: "2s" },
  { decision: "ALLOW", action: "db_query", reason: "Passed all checks", risk: "low", ago: "5s" },
  { decision: "BLOCK", action: "api_call", reason: "Sensitive data detected", risk: "high", ago: "12s" },
  { decision: "REVIEW", action: "bulk_send", reason: "50+ recipients flagged", risk: "high", ago: "28s" },
  { decision: "ALLOW", action: "read_user", reason: "Passed all checks", risk: "low", ago: "41s" },
];

const REPLIT_LAYERS = [
  { label: "Infrastructure & Sandboxing", icon: Cpu, desc: "microVMs, isolated containers, resource limits" },
  { label: "Dev/Prod Database Separation", icon: Database, desc: "Separate environments, instant rollbacks" },
  { label: "Web Application Firewall", icon: Globe, desc: "DDoS protection, known CVE blocking" },
  { label: "Dependency Scanning", icon: GitBranch, desc: "Refuses packages < 3 days old (supply chain)" },
];

const FOUR_GAPS = [
  { icon: Lock, label: "Access Control", problem: "The AI doesn't know your business logic", solution: "Visual rule toggles — enforce who sees what, without writing code", color: "text-blue-400", glow: "group-hover:shadow-blue-500/20" },
  { icon: Shield, label: "Prompt Injection", problem: "Malicious inputs hijack your agent", solution: "Firewall sits between inputs and execution, blocking attacks in real time", color: "text-red-400", glow: "group-hover:shadow-red-500/20" },
  { icon: Zap, label: "Least Privilege", problem: "Agents have god-mode access by default", solution: "Action gating — agents get only what they need, only when they need it", color: "text-orange-400", glow: "group-hover:shadow-orange-500/20" },
  { icon: Eye, label: "Threat Modelling", problem: "Vibecoders can't see \"unknown unknowns\"", solution: "Plain-English explanations of every blocked event — no security jargon", color: "text-emerald-400", glow: "group-hover:shadow-emerald-500/20" },
];

const ROADMAP = [
  { icon: Zap, title: "Agent Mode Toggle", desc: 'Give your AI a scoped window of access, then take it back. Like giving a child money for one thing — not your whole wallet.', credit: "Inspired by Raymmar × Replit CTO", preview: true },
  { icon: CheckCircle2, title: "Verified Apps Directory", desc: "Public listing of apps that passed AgentGuard checks. Build trust before users even sign up.", preview: false },
  { icon: Layers, title: "Shared Threat Intelligence", desc: "Patterns blocked in one app protect all apps. The more builders use AgentGuard, the smarter it gets.", preview: false },
  { icon: Sparkles, title: "One-click Threat Modelling", desc: "Answer plain-English questions about your app. Get a security plan the AI can implement automatically.", preview: false },
];

function WaitlistBtn() {
  const [done, setDone] = useState(false);
  return done
    ? <span className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Added</span>
    : <button onClick={() => setDone(true)} className="text-xs text-primary hover:underline flex items-center gap-1"><Bell className="h-3 w-3" />Notify me</button>;
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* ── NAV ── */}
      <header className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-bold text-lg">
            <div className="h-9 w-9 rounded-xl flex-shrink-0 flex items-center justify-center" style={{background:"linear-gradient(135deg,hsl(220,20%,12%),hsl(220,22%,16%))"}}>
              <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Left wing */}
                <path d="M14 13 C10 11 4 13 2 9 C5 7 10 8 14 13Z" fill="hsl(214,85%,65%)"/>
                <path d="M14 15 C9 14 3 17 1 14 C4 11 10 12 14 15Z" fill="hsl(214,85%,58%)" opacity="0.8"/>
                {/* Right wing */}
                <path d="M18 13 C22 11 28 13 30 9 C27 7 22 8 18 13Z" fill="#F5821F"/>
                <path d="M18 15 C23 14 29 17 31 14 C28 11 22 12 18 15Z" fill="#F5821F" opacity="0.8"/>
                {/* Body/robe */}
                <path d="M13 16 L11 27 L16 24 L21 27 L19 16 Z" fill="#F5821F"/>
                {/* Torso */}
                <path d="M13 11 L13 17 L19 17 L19 11 Q16 9 13 11Z" fill="hsl(214,85%,65%)" opacity="0.9"/>
                {/* Head */}
                <circle cx="16" cy="8" r="3" fill="#F5821F"/>
              </svg>
            </div>
            <span>AgentGuard</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#gaps" className="hover:text-foreground transition-colors">Features</a>
            <a href="#origin" className="hover:text-foreground transition-colors">Origin</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="https://github.com/agentguard-dev/agentguard" target="_blank" rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              GitHub
            </a>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:block">Log in</Link>
            <Button asChild size="sm" className="shadow-lg shadow-primary/20">
              <Link href="/signup">Get Started Free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-14">

        {/* ── HERO ── */}
        <section className="relative min-h-[92vh] flex items-center overflow-hidden">
          {/* Grid background */}
          <div className="absolute inset-0 bg-grid opacity-30" />

          {/* Orange + Blue dual glow — bottom-left warm, top-right cool */}
          <div className="absolute -bottom-20 -left-20 w-[700px] h-[500px] rounded-full blur-[130px] pointer-events-none"
            style={{ background: "radial-gradient(ellipse, hsl(22 88% 52% / 0.32) 0%, transparent 65%)" }} />
          <div className="absolute -top-20 -right-20 w-[700px] h-[500px] rounded-full blur-[130px] pointer-events-none"
            style={{ background: "radial-gradient(ellipse, hsl(214 85% 58% / 0.22) 0%, transparent 65%)" }} />
          {/* Centre blend */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full blur-[100px] pointer-events-none"
            style={{ background: "radial-gradient(ellipse, hsl(345 55% 60% / 0.08) 0%, transparent 70%)" }} />

          <div className="relative max-w-6xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center w-full">
            {/* Left: copy */}
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-8">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  Built for the Replit Buildathon · Free forever
                </div>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
                className="text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] mb-6"
              >
                Your AI agent<br />is powerful.<br />
                <span style={{
                  background: "linear-gradient(90deg, hsl(22,88%,52%) 0%, hsl(214,85%,62%) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text"
                }}>Is it safe?</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-md"
              >
                AgentGuard is a real-time firewall for AI apps. Intercept every action,
                block prompt injections, and enforce rules — before anything goes wrong.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="flex flex-wrap gap-3"
              >
                <Button size="lg" asChild className="h-11 px-7 text-sm font-semibold shadow-lg shadow-primary/25 glow-orange">
                  <Link href="/signup">Start protecting my app <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-11 px-7 text-sm border-blue-500/40 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500/60 hover:text-blue-300 transition-all"
                  style={{ boxShadow: "0 0 18px hsl(214 85% 58% / 0.15)" }}>
                  <a href="#how-it-works">See how it works</a>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-6 mt-10 text-xs text-muted-foreground"
              >
                {[
                  { t: "No credit card", c: "text-primary" },
                  { t: "2-minute setup", c: "text-blue-400" },
                  { t: "Works with any LLM", c: "text-primary" },
                ].map(({ t, c }) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className={`h-3.5 w-3.5 ${c}`} />{t}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Right: Origin Story video — the hook that explains why AgentGuard exists */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              {/* Label */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Origin story</span>
                <div className="h-px flex-1 bg-primary/20" />
              </div>

              {/* Video thumbnail with orange→blue gradient border */}
              <div className="p-[1.5px] rounded-2xl" style={{
                background: "linear-gradient(135deg, hsl(22,88%,52%) 0%, hsl(214,85%,58%) 100%)",
                boxShadow: "0 0 50px hsl(22 88% 52% / 0.2), 0 0 80px hsl(214 85% 58% / 0.15)"
              }}>
                <a
                  href="https://www.youtube.com/live/F7SUuyh016A"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block relative rounded-2xl overflow-hidden aspect-video cursor-pointer"
                >
                  <img
                    src="https://img.youtube.com/vi/F7SUuyh016A/maxresdefault.jpg"
                    alt="Replit CTO Luis Héctor Chávez and Raymmar — the conversation that started AgentGuard"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/45 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                    <div className="h-16 w-16 rounded-full bg-red-600 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                      <Play className="h-7 w-7 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                    <p className="text-white font-semibold text-sm">Replit CTO Luis Héctor Chávez × Raymmar</p>
                    <p className="text-white/60 text-xs mt-0.5">The conversation that started AgentGuard · Watch on YouTube</p>
                  </div>
                </a>
              </div>

              {/* Pull quote beneath */}
              <p className="mt-4 text-xs text-muted-foreground italic text-center px-2">
                "Security is a shared responsibility model." — Luis Héctor Chávez, Replit CTO
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── REPLIT SECURITY STACK ── */}
        <section className="border-t border-white/5 py-24">
          <div className="max-w-4xl mx-auto px-6">
            <FadeIn className="mb-12">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">The foundation you already have</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <h2 className="text-3xl font-bold text-center mb-3">Replit secures the infrastructure</h2>
              <p className="text-center text-muted-foreground max-w-xl mx-auto">
                Security is a shared responsibility model. Replit handles everything below your app.
                <br />The application layer — what your AI <em>decides to do</em> — that's on you.
              </p>
            </FadeIn>

            <div className="space-y-2 max-w-2xl mx-auto">
              {REPLIT_LAYERS.map((layer, i) => (
                <FadeIn key={layer.label} delay={i * 0.08}>
                  <div className="flex items-center gap-4 p-4 rounded-xl border transition-colors"
                    style={{ borderColor: "hsl(214 85% 58% / 0.2)", background: "hsl(214 85% 58% / 0.05)" }}>
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: "hsl(214 85% 58% / 0.12)" }}>
                      <layer.icon className="h-4 w-4 text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{layer.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{layer.desc}</div>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-blue-400 flex-shrink-0" />
                  </div>
                </FadeIn>
              ))}

              <FadeIn delay={0.4}>
                <div className="relative flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-primary/50 bg-primary/5">
                  <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <Cpu className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-primary">AI Agent Behaviour Layer</div>
                    <div className="text-xs text-muted-foreground mt-0.5">What your agent does, says, and decides — in real time, with real users</div>
                  </div>
                  <AlertTriangle className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="absolute -top-2.5 right-4 text-[10px] font-bold bg-primary text-white px-2 py-0.5 rounded-full">YOUR RESPONSIBILITY</span>
                </div>
              </FadeIn>
            </div>

            <FadeIn delay={0.5} className="mt-6 text-center">
              <p className="text-sm text-muted-foreground italic">
                "Security is a shared responsibility model." — Luis Héctor Chávez, Replit CTO
              </p>
            </FadeIn>
          </div>
        </section>

        {/* ── SHARED RESPONSIBILITY MOMENT ── */}
        <section className="border-t border-white/5 py-24 bg-card/20">
          <div className="max-w-4xl mx-auto px-6">
            <FadeIn className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">You already know two rules</h2>
              <p className="text-muted-foreground">Every vibecoder building on Replit is told these from day one.</p>
            </FadeIn>

            <div className="grid md:grid-cols-2 gap-4 mb-16">
              {[
                { n: "1", rule: "Never paste API keys or passwords into the AI chat", sub: "Use the secrets manager so your agent never sees raw credentials." },
                { n: "2", rule: "Explicitly define who is allowed to see or edit your data", sub: "The AI doesn't know your business logic — you have to tell it." },
              ].map((item) => (
                <FadeIn key={item.n}>
                  <div className="p-6 rounded-xl bg-background border border-border/60 h-full">
                    <div className="h-8 w-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm mb-4">{item.n}</div>
                    <p className="font-semibold text-base mb-2 leading-snug">{item.rule}</p>
                    <p className="text-sm text-muted-foreground">{item.sub}</p>
                  </div>
                </FadeIn>
              ))}
            </div>

            <FadeIn className="max-w-2xl mx-auto text-center bg-background border border-border/60 rounded-2xl p-8">
              <p className="text-2xl font-bold mb-3">But what happens when real users arrive?</p>
              <p className="text-muted-foreground leading-relaxed">
                Your AI agent now makes decisions in real time — with inputs you never wrote, from users you've never met.
                Two rules aren't enough anymore.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* ── 4 GAPS ── */}
        <section id="gaps" className="border-t border-white/5 py-24">
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="text-center mb-14">
              <span className="text-xs font-semibold tracking-widest text-primary uppercase">Where AgentGuard lives</span>
              <h2 className="text-3xl font-bold mt-3 mb-3">The four gaps we fill</h2>
              <p className="text-muted-foreground">Works with Claude, GPT, Gemini, and any AI framework.</p>
            </FadeIn>

            <div className="grid md:grid-cols-2 gap-4">
              {FOUR_GAPS.map((gap, i) => (
                <FadeIn key={gap.label} delay={i * 0.08}>
                  <div className={`group relative p-6 rounded-xl border border-white/8 bg-card hover:border-white/15 transition-all hover:shadow-xl ${gap.glow} h-full`}>
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                        <gap.icon className={`h-5 w-5 ${gap.color}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-sm">{gap.label}</span>
                          <span className="text-xs text-muted-foreground">· the problem</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 leading-relaxed italic">"{gap.problem}"</p>
                        <div className="flex items-start gap-1.5">
                          <ChevronRight className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${gap.color}`} />
                          <p className="text-sm leading-relaxed">{gap.solution}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" className="border-t border-white/5 py-24 bg-card/20">
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="text-center mb-14">
              <h2 className="text-3xl font-bold mb-3">Up and running in 2 minutes</h2>
              <p className="text-muted-foreground">One package. Four steps. Real protection.</p>
            </FadeIn>

            <div className="grid md:grid-cols-4 gap-6 mb-16">
              {[
                { n: "01", title: "Sign up free", desc: "Create your workspace and get an API key instantly." },
                { n: "02", title: "Install SDK", desc: "pip install agentguard — no infra, no config files." },
                { n: "03", title: "Wrap actions", desc: "Route any agent action through guard.check() before running it." },
                { n: "04", title: "Monitor live", desc: "Every decision is logged, explained, and visible in your dashboard." },
              ].map((step, i) => (
                <FadeIn key={step.n} delay={i * 0.1}>
                  <div className="text-center">
                    <div className="text-5xl font-black text-primary/15 font-mono mb-4">{step.n}</div>
                    <h3 className="font-bold text-sm mb-2">{step.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>

            <FadeIn className="max-w-2xl mx-auto">
              <div className="rounded-2xl border border-white/8 overflow-hidden bg-[#0b0d12]">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-500/60" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                    <div className="h-3 w-3 rounded-full bg-green-500/60" />
                  </div>
                  <Code2 className="h-3.5 w-3.5 text-muted-foreground ml-2" />
                  <span className="text-xs text-muted-foreground font-mono">agent.py</span>
                </div>
                <pre className="p-6 text-xs font-mono leading-relaxed overflow-x-auto"><code>{`import agentguard

guard = agentguard.init(api_key="ag_live_...")

# Wrap any risky action
result = guard.check(
    action="send_email",
    payload={"to": user_email, "body": agent_output},
    agent_id="sales-agent",
    app_user_id=current_user.id,
)

if result.decision == "allow":
    send_email(user_email, agent_output)
elif result.decision == "block":
    # Prompt injection or policy violation
    return {"error": result.reason}  # "Prompt injection detected"`}</code></pre>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Terminal className="h-3.5 w-3.5" />
                <code className="bg-white/5 px-2 py-0.5 rounded font-mono">pip install agentguard</code>
                <span>·</span>
                <span>No infrastructure required</span>
              </div>
            </FadeIn>
          </div>
        </section>


        {/* ── ROADMAP ── */}
        <section className="border-t border-white/5 py-24 bg-card/20">
          <div className="max-w-5xl mx-auto px-6">
            <FadeIn className="text-center mb-14">
              <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">What's next</span>
              <h2 className="text-3xl font-bold mt-3 mb-3">Built for the age of AI agents</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">The core product is free and live today. These are coming next.</p>
            </FadeIn>
            <div className="grid md:grid-cols-2 gap-4">
              {ROADMAP.map((item, i) => (
                <FadeIn key={item.title} delay={i * 0.08}>
                  <div className="p-6 rounded-xl border border-white/6 bg-background/60 hover:border-white/12 transition-all h-full flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm">{item.title}</span>
                            <span className="text-[10px] bg-white/8 text-muted-foreground px-2 py-0.5 rounded-full">Soon</span>
                          </div>
                        </div>
                      </div>
                      <WaitlistBtn />
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">{item.desc}</p>
                    {item.credit && <p className="text-xs text-muted-foreground/50 mt-3 italic">{item.credit}</p>}
                    {item.preview && (
                      <div className="mt-4 flex items-center gap-3 bg-white/5 rounded-lg px-3 py-2.5 border border-white/5 w-fit">
                        <span className="text-xs text-muted-foreground font-mono">Mode</span>
                        <span className="text-xs text-red-400 font-semibold">Restricted</span>
                        <div className="relative w-10 h-5 rounded-full bg-primary/30 border border-primary/40">
                          <div className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-primary shadow-md" />
                        </div>
                        <span className="text-xs text-emerald-400 font-semibold">Full Access</span>
                      </div>
                    )}
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="border-t border-white/5 py-28">
          <div className="max-w-2xl mx-auto px-6 text-center">
            <FadeIn className="space-y-7">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto glow-orange">
                <Shield className="h-7 w-7 text-primary" />
              </div>
              <h2 className="text-4xl font-black tracking-tight">Ready to protect your AI app?</h2>
              <p className="text-muted-foreground text-lg">Free forever. No credit card. 2-minute setup.</p>
              <Button size="lg" asChild className="h-12 px-10 shadow-xl shadow-primary/25 glow-orange">
                <Link href="/signup">Start Building Securely <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </FadeIn>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/5 py-8 bg-card/30">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold">
            <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
              <Shield className="h-3.5 w-3.5 text-white" />
            </div>
            AgentGuard
          </div>
          <div className="flex items-center gap-2 text-xs text-primary font-semibold border border-primary/20 rounded-full px-4 py-1.5 bg-primary/5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Built in 24h · Replit Buildathon · May 2025
          </div>
          <p className="text-xs text-muted-foreground">Free forever · No pricing · Just protection</p>
        </div>
      </footer>
    </div>
  );
}
