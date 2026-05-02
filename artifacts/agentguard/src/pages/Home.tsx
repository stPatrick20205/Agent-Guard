import { useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Shield, ArrowRight, Lock, Eye, Zap, Database, CheckCircle2,
  Code2, Terminal, ChevronRight, AlertTriangle, Users, Layers,
  Globe, Cpu, GitBranch, Sparkles, Bell
} from "lucide-react";

function FadeIn({
  children,
  delay = 0,
  className = "",
  from = "bottom",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  from?: "bottom" | "left" | "right" | "none";
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const initial =
    from === "bottom" ? { opacity: 0, y: 32 }
    : from === "left" ? { opacity: 0, x: -32 }
    : from === "right" ? { opacity: 0, x: 32 }
    : { opacity: 0 };
  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={inView ? { opacity: 1, x: 0, y: 0 } : initial}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const PYTHON_SDK = `import agentguard

guard = agentguard.init(api_key="ag_live_...")

# Wrap any risky action — AgentGuard decides in real time
result = guard.check(
    action="send_email",
    payload={"to": user_email, "body": agent_output},
    agent_id="my-agent",
    app_user_id=current_user.id,
)

if result.decision == "allow":
    send_email(user_email, agent_output)
elif result.decision == "block":
    # Prompt injection or policy violation detected
    return {"error": result.reason}`;

const REPLIT_LAYERS = [
  { label: "Infrastructure & Sandboxing", icon: Cpu, desc: "Isolated containers, network policies, resource limits" },
  { label: "Dev/Prod DB Separation", icon: Database, desc: "Separate environments prevent accidental data leaks" },
  { label: "Web Application Firewall", icon: Globe, desc: "DDoS protection, rate limiting at the network edge" },
  { label: "Dependency Scanning", icon: GitBranch, desc: "Automated vulnerability detection in your packages" },
];

const FOUR_GAPS = [
  {
    icon: Lock,
    problem: "Access control for non-technical builders",
    solution: "Visual rule toggles that enforce access logic without writing code",
    color: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    icon: Shield,
    problem: "Prompt injection attacks",
    solution: "Firewall sits between your AI and untrusted inputs, blocking malicious instructions before they reach the agent",
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/20",
  },
  {
    icon: Zap,
    problem: '"Kid with a wallet" — agents with too much power',
    solution: "Least-privilege action gating: agents get only the access they need, for only as long as they need it",
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: Eye,
    problem: "Threat modelling for vibecoders",
    solution: "Plain-English explanations of what happened and what to fix — no security vocabulary required",
    color: "text-green-400",
    bg: "bg-green-500/10 border-green-500/20",
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Sign up free", desc: "Create your AgentGuard workspace and get an API key instantly." },
  { step: "02", title: "Install the SDK", desc: "pip install agentguard — one package, no infrastructure to manage." },
  { step: "03", title: "Wrap risky actions", desc: "Route any agent action through AgentGuard before executing it." },
  { step: "04", title: "Monitor in real time", desc: "Every decision logged, explained, and visible in your dashboard." },
];

const ROADMAP = [
  {
    icon: Zap,
    title: "Agent Mode Toggle",
    desc: "Give your AI a scoped window of access, then take it back. Like giving a child money for one specific thing — not your whole wallet.",
    credit: "Inspired by a conversation with Raymmar",
    preview: (
      <div className="mt-4 flex items-center gap-3 bg-background/60 rounded-xl px-4 py-3 border border-border/50 w-fit">
        <span className="text-xs text-muted-foreground font-mono">Mode</span>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-red-400 font-semibold">Restricted</span>
          <div className="relative w-10 h-5 rounded-full bg-primary/30 border border-primary/40 cursor-pointer">
            <div className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-primary shadow-lg shadow-primary/50" />
          </div>
          <span className="text-xs text-green-400 font-semibold">Full Access</span>
        </div>
      </div>
    ),
  },
  {
    icon: CheckCircle2,
    title: "Verified Apps Directory",
    desc: "A public listing of apps that have passed AgentGuard checks. Build trust before users even sign up.",
    preview: null,
  },
  {
    icon: Layers,
    title: "Shared Threat Intelligence",
    desc: "Patterns blocked in one app protect all apps. The more builders use AgentGuard, the smarter it gets.",
    preview: null,
  },
  {
    icon: Sparkles,
    title: "One-click Threat Modelling",
    desc: "Answer plain-English questions about your app. Get a security plan the AI can implement automatically.",
    preview: null,
  },
];

function WaitlistButton() {
  const [done, setDone] = useState(false);
  return done ? (
    <span className="text-xs text-green-400 font-medium flex items-center gap-1.5">
      <CheckCircle2 className="h-3.5 w-3.5" /> You're on the list
    </span>
  ) : (
    <button
      onClick={() => setDone(true)}
      className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
    >
      <Bell className="h-3 w-3" /> Notify me
    </button>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Fixed nav */}
      <header className="fixed top-0 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Shield className="h-6 w-6 text-primary" />
            <span>AgentGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Log in
            </Link>
            <Button asChild>
              <Link href="/signup">Get Started — it's free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-16">

        {/* ── 1. HERO ── */}
        <section className="relative container mx-auto px-4 pt-28 pb-32 text-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(250,204,21,0.08),transparent)] pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse" />
              Built in 24h for the Replit Buildathon · Free forever
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight text-balance">
              Make your AI app safe<br />
              for real users{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-300">in 2 minutes.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              AgentGuard sits between your AI app and real-world actions — blocking prompt injections,
              data misuse, bulk operations, and runaway agent behaviour before they happen.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button size="lg" asChild className="h-12 px-8 text-base shadow-lg shadow-primary/20">
                <Link href="/signup">
                  Start Free <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base">
                <a href="#how-it-works">See how it works</a>
              </Button>
            </div>
          </motion.div>
        </section>

        {/* ── 2. REPLIT'S SECURITY STACK ── */}
        <section className="container mx-auto px-4 py-24 border-t border-border/50">
          <FadeIn className="text-center mb-16 max-w-3xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-4">The foundation you already have</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Replit has done the hard infrastructure work
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Security is a shared responsibility model. Replit handles the layers below your application.
              But the application logic — what your <em>AI agent decides to do</em> — that's on you.
            </p>
          </FadeIn>

          <div className="max-w-2xl mx-auto space-y-3">
            {REPLIT_LAYERS.map((layer, i) => (
              <FadeIn key={layer.label} delay={i * 0.1}>
                <div className="flex items-center gap-4 p-4 rounded-xl border border-green-500/20 bg-green-500/5">
                  <div className="h-9 w-9 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <layer.icon className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{layer.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{layer.desc}</div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                </div>
              </FadeIn>
            ))}

            <FadeIn delay={0.45}>
              <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 relative">
                <div className="h-9 w-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <Cpu className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-primary">AI Agent Behaviour Layer</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    What your agent does, says, and decides — in real time, with real users
                  </div>
                </div>
                <AlertTriangle className="h-5 w-5 text-primary flex-shrink-0" />
                <span className="absolute -top-2.5 right-4 text-[10px] font-bold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                  YOUR RESPONSIBILITY
                </span>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.6} className="mt-8 text-center">
            <p className="text-sm text-muted-foreground italic max-w-lg mx-auto">
              "Security is a shared responsibility model." — Luis Héctor Chávez, Replit CTO
            </p>
          </FadeIn>
        </section>

        {/* ── 3. SHARED RESPONSIBILITY MOMENT ── */}
        <section className="border-t border-border/50 py-24 bg-card/30">
          <div className="container mx-auto px-4">
            <FadeIn className="text-center mb-12">
              <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Two rules every builder must know</p>
              <h2 className="text-3xl md:text-4xl font-bold">
                You already know the basics
              </h2>
            </FadeIn>

            <div className="max-w-2xl mx-auto space-y-4 mb-16">
              {[
                { num: "1", rule: "Never paste API keys or passwords into the AI chat" },
                { num: "2", rule: "Explicitly define who is allowed to see or edit your data — the AI doesn't know your business logic" },
              ].map((item) => (
                <FadeIn key={item.num}>
                  <div className="flex gap-4 items-start p-5 rounded-2xl bg-background border border-border/70">
                    <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0 mt-0.5">
                      {item.num}
                    </div>
                    <p className="text-lg font-medium leading-snug mt-0.5">{item.rule}</p>
                  </div>
                </FadeIn>
              ))}
            </div>

            <FadeIn className="max-w-3xl mx-auto text-center">
              <div className="inline-block bg-background border border-border rounded-2xl px-8 py-8">
                <Users className="h-10 w-10 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-3">But what happens when real users arrive?</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  Your AI agent now has to make decisions in real time that you never anticipated — with inputs
                  you never wrote, from users you've never met. The two rules above aren't enough anymore.
                </p>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── 4. THE FOUR GAPS ── */}
        <section className="container mx-auto px-4 py-24 border-t border-border/50">
          <FadeIn className="text-center mb-16">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-4">Where AgentGuard lives</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The four gaps we fill</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Works with Claude, GPT, Gemini, and any AI framework your Replit app uses.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {FOUR_GAPS.map((gap, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className={`p-6 rounded-2xl border ${gap.bg} h-full`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-lg bg-background/50 border border-border/50 flex items-center justify-center">
                      <gap.icon className={`h-5 w-5 ${gap.color}`} />
                    </div>
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">The problem</div>
                  </div>
                  <p className="font-semibold text-base mb-3 leading-snug">{gap.problem}</p>
                  <div className="flex items-start gap-2 mt-4 pt-4 border-t border-border/30">
                    <ChevronRight className={`h-4 w-4 mt-0.5 flex-shrink-0 ${gap.color}`} />
                    <p className="text-sm text-muted-foreground leading-relaxed">{gap.solution}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── 5. HOW IT WORKS ── */}
        <section id="how-it-works" className="border-t border-border/50 py-24 bg-card/30">
          <div className="container mx-auto px-4">
            <FadeIn className="text-center mb-16">
              <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Get protected in minutes</p>
              <h2 className="text-3xl md:text-4xl font-bold">How it works</h2>
            </FadeIn>

            <div className="grid md:grid-cols-4 gap-6 mb-20 max-w-5xl mx-auto">
              {HOW_IT_WORKS.map((step, i) => (
                <FadeIn key={step.step} delay={i * 0.1}>
                  <div className="text-center">
                    <div className="text-4xl font-black text-primary/20 mb-3 font-mono">{step.step}</div>
                    <h3 className="font-bold text-base mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>

            <FadeIn className="max-w-3xl mx-auto">
              <div className="rounded-2xl border border-border/70 overflow-hidden bg-[#0d1117]">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-[#161b22]">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-500/70" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500/70" />
                    <div className="h-3 w-3 rounded-full bg-green-500/70" />
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-mono">agent.py</span>
                  </div>
                </div>
                <pre className="p-6 text-sm font-mono text-green-300/90 overflow-x-auto leading-relaxed">
                  <code>{PYTHON_SDK}</code>
                </pre>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Terminal className="h-3.5 w-3.5" />
                <code className="bg-muted/50 px-2 py-0.5 rounded font-mono">pip install agentguard</code>
                <span>·</span>
                <span>No infrastructure to manage</span>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── 6. ORIGIN STORY + VIDEO ── */}
        <section className="container mx-auto px-4 py-24 border-t border-border/50">
          <div className="max-w-3xl mx-auto">
            <FadeIn className="text-center mb-10">
              <p className="text-xs font-semibold tracking-widest text-primary uppercase mb-4">Origin story</p>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">This is the conversation that started it</h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Replit CTO Luis Héctor Chávez and Raymmar laid out exactly what Replit secures — and where
                the shared responsibility gap begins. AgentGuard was built to fill that gap.
              </p>
            </FadeIn>

            <FadeIn delay={0.2}>
              <a
                href="https://www.youtube.com/live/F7SUuyh016A"
                target="_blank"
                rel="noopener noreferrer"
                className="group block relative rounded-2xl overflow-hidden border border-border/70 aspect-video shadow-2xl shadow-black/40 cursor-pointer"
              >
                <img
                  src="https://img.youtube.com/vi/F7SUuyh016A/maxresdefault.jpg"
                  alt="Replit CTO Luis Héctor Chávez — the conversation that started AgentGuard"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <div className="h-20 w-20 rounded-full bg-red-600 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                    <svg viewBox="0 0 24 24" fill="white" className="h-9 w-9 ml-1">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-white font-semibold text-lg">Replit CTO Luis Héctor Chávez × Raymmar</p>
                  <p className="text-white/60 text-sm mt-1">Watch on YouTube · The conversation that started AgentGuard</p>
                </div>
              </a>
            </FadeIn>
          </div>
        </section>

        {/* ── 7. ROADMAP ── */}
        <section className="border-t border-border/50 py-24 bg-card/30">
          <div className="container mx-auto px-4">
            <FadeIn className="text-center mb-4">
              <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">What's coming next</p>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Built for the age of AI agents —<br className="hidden md:block" />
                not just the apps they run inside
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                These features are on the roadmap. The core product is free and live today.
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto mt-14">
              {ROADMAP.map((item, i) => (
                <FadeIn key={item.title} delay={i * 0.1}>
                  <div className="p-6 rounded-2xl border border-border/50 bg-background/60 h-full flex flex-col opacity-90 hover:opacity-100 transition-opacity">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <item.icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-sm">{item.title}</h3>
                          <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium">Coming soon</span>
                        </div>
                      </div>
                      <WaitlistButton />
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">{item.desc}</p>
                    {item.credit && (
                      <p className="text-xs text-muted-foreground/60 mt-3 italic">{item.credit}</p>
                    )}
                    {item.preview}
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── 8. FINAL CTA ── */}
        <section className="container mx-auto px-4 py-28 text-center border-t border-border/50">
          <FadeIn className="max-w-2xl mx-auto space-y-8">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Ready to protect your AI app?
            </h2>
            <p className="text-muted-foreground text-lg">
              Free forever. No credit card. Up and running in under 2 minutes.
            </p>
            <Button size="lg" asChild className="h-13 px-10 text-base shadow-lg shadow-primary/20">
              <Link href="/signup">
                Start Building Securely <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </FadeIn>
        </section>
      </main>

      {/* ── FOOTER / BUILDATHON BADGE ── */}
      <footer className="border-t border-border/50 py-10 bg-card/50">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Shield className="h-5 w-5 text-primary" />
            <span>AgentGuard</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary">
              <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Built in 24 hours · Replit Buildathon · May 2025
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Free forever · No pricing · Just protection</p>
        </div>
      </footer>
    </div>
  );
}
