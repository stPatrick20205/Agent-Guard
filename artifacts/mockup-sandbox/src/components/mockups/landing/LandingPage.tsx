import { Shield, ChevronRight, Lock, Key, FileCode, CheckCircle2, AlertTriangle, ShieldAlert, Cpu, Activity, Zap, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#020617] text-foreground font-sans overflow-x-hidden selection:bg-primary/30 selection:text-primary">
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
        
        @keyframes scan-line {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        .animate-scan { animation: scan-line 6s linear infinite; }
        
        @keyframes dash {
          to { stroke-dashoffset: 0; }
        }
        .path-dash {
          stroke-dasharray: 20;
          stroke-dashoffset: 1000;
          animation: dash 20s linear infinite;
        }

        .bg-grid-pattern {
          background-image: 
            linear-gradient(to right, rgba(251, 188, 36, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(251, 188, 36, 0.05) 1px, transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>

      {/* 1. Hero */}
      <section className="relative min-h-[90vh] flex flex-col justify-center pt-20 pb-20 overflow-hidden bg-grid-pattern">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-[#020617]/80 to-[#020617] pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-50" />
        
        <div className="max-w-6xl mx-auto px-6 text-center relative z-10 w-full">
          <div className="inline-flex items-center justify-center p-4 rounded-2xl mb-12 relative group">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-all duration-700 animate-pulse-glow" />
            <div className="relative bg-[#050a1a] border border-primary/30 p-4 rounded-2xl shadow-[0_0_30px_rgba(251,188,36,0.15)]">
              <Shield className="w-10 h-10 text-primary" />
            </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 text-transparent bg-clip-text bg-gradient-to-b from-white via-white/90 to-white/40 drop-shadow-sm leading-tight">
            Ship AI Features <br className="hidden md:block" /> Without Fear.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground/90 max-w-3xl mx-auto mb-12 font-medium">
            The active security layer for production LLM apps. Block prompt injections, enforce granular access, and monitor threats in real-time.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Button size="lg" className="h-16 px-10 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto shadow-[0_0_40px_rgba(251,188,36,0.35)] hover:shadow-[0_0_60px_rgba(251,188,36,0.5)] transition-all duration-300 border border-primary/50">
              Deploy Firewall <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="h-16 px-10 text-lg font-semibold w-full sm:w-auto border-border/50 hover:bg-secondary/50 hover:border-primary/30 transition-colors backdrop-blur-sm bg-secondary/20">
              <FileCode className="mr-2 w-5 h-5 text-muted-foreground" /> View Documentation
            </Button>
          </div>
        </div>

        {/* Live Threat Bar */}
        <div className="absolute bottom-0 left-0 right-0 border-y border-border/40 bg-secondary/40 backdrop-blur-md overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8 text-sm font-mono whitespace-nowrap overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-3 text-emerald-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>SYSTEM ACTIVE</span>
            </div>
            <div className="w-px h-4 bg-border/50" />
            <div className="flex gap-8 text-muted-foreground">
              <span>Threats Blocked (24h): <strong className="text-white">12,492</strong></span>
              <span>Active Nodes: <strong className="text-white">US-EAST, EU-WEST</strong></span>
              <span className="flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Latency: <strong className="text-primary">12ms</strong></span>
            </div>
            <div className="w-px h-4 bg-border/50" />
            <div className="text-destructive/80 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Latest: SQL Injection Blocked [IP: 192.168.***]</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Gaps / Problem Solution */}
      <section className="py-32 px-6 bg-[#050a1a] relative">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">The Missing Layer in AI Architecture</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">LLMs are unpredictable. Your application cannot afford to be.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-secondary/20 border-border/30 hover:border-primary/30 transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-background border border-border/50 rounded-xl flex items-center justify-center mb-6 shadow-inner group-hover:border-primary/50 transition-colors">
                  <ShieldAlert className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-2xl mb-4">Prompt Injection Defense</CardTitle>
                <CardDescription className="text-base text-muted-foreground/80 leading-relaxed">
                  Real-time heuristic scanning of incoming prompts. We detect and drop malicious instructions before they reach your expensive model calls.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-secondary/20 border-border/30 hover:border-primary/30 transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-background border border-border/50 rounded-xl flex items-center justify-center mb-6 shadow-inner group-hover:border-primary/50 transition-colors">
                  <Lock className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-2xl mb-4">Least-Privilege Gating</CardTitle>
                <CardDescription className="text-base text-muted-foreground/80 leading-relaxed">
                  Stop giving agents god-mode access. Define granular capabilities per session. If an agent tries to drop a table, we block it at the network layer.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-secondary/20 border-border/30 hover:border-primary/30 transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-background border border-border/50 rounded-xl flex items-center justify-center mb-6 shadow-inner group-hover:border-primary/50 transition-colors">
                  <Cpu className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-2xl mb-4">Declarative Rules Engine</CardTitle>
                <CardDescription className="text-base text-muted-foreground/80 leading-relaxed">
                  Write security policies without writing complex middleware. Simple YAML or dashboard-driven rules enforce business logic universally.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-secondary/20 border-border/30 hover:border-primary/30 transition-all duration-500 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="p-8">
                <div className="w-14 h-14 bg-background border border-border/50 rounded-xl flex items-center justify-center mb-6 shadow-inner group-hover:border-primary/50 transition-colors">
                  <Activity className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-2xl mb-4">Forensic Audit Logs</CardTitle>
                <CardDescription className="text-base text-muted-foreground/80 leading-relaxed">
                  Every decision, payload, and threat scored and logged. When something looks suspicious, you have complete visibility into the exact prompt chain.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-32 px-6 relative overflow-hidden bg-grid-pattern">
        <div className="absolute inset-0 bg-gradient-to-b from-[#050a1a] via-transparent to-[#050a1a] pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">4 Lines to Total Protection</h2>
            <p className="text-xl text-muted-foreground">Drop the SDK into any Python or Node.js environment.</p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              {[
                { step: "01", title: "Initialize Guard", desc: "Instantiate the client with your environment API key." },
                { step: "02", title: "Wrap Executions", desc: "Pass user intent through the firewall before it hits the LLM." },
                { step: "03", title: "Handle Denials", desc: "Gracefully catch blocked actions with explicit error boundaries." },
                { step: "04", title: "Monitor", desc: "Watch threats get neutralized in your live dashboard." }
              ].map((s) => (
                <div key={s.step} className="flex gap-6 group">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-secondary/50 flex items-center justify-center font-mono font-bold text-primary border border-border/30 group-hover:border-primary/50 group-hover:bg-primary/10 transition-colors shadow-[0_0_15px_rgba(251,188,36,0)] group-hover:shadow-[0_0_15px_rgba(251,188,36,0.1)]">
                    {s.step}
                  </div>
                  <div>
                    <h3 className="font-bold text-xl mb-2 text-foreground/90">{s.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-indigo-500/30 to-primary/30 rounded-2xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-[#0d1117] rounded-xl border border-white/10 overflow-hidden shadow-2xl">
                <div className="flex items-center px-4 py-3 bg-[#161B22] border-b border-white/5">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-destructive/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="ml-4 text-xs font-mono text-white/40">app.py</span>
                  <div className="ml-auto flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">PROTECTED</span>
                  </div>
                </div>
                <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto selection:bg-primary/30">
                  <pre>
                    <span className="text-[#FF7B72]">from</span> <span className="text-[#C9D1D9]">agentguard</span> <span className="text-[#FF7B72]">import</span> <span className="text-[#C9D1D9]">Guard</span>
                    <br /><br />
                    <span className="text-[#8B949E]"># Initialize the firewall</span>
                    <br />
                    <span className="text-[#C9D1D9]">guard = Guard(api_key=</span><span className="text-[#A5D6FF]">&quot;ag_live_x8f9...&quot;</span><span className="text-[#C9D1D9]">)</span>
                    <br /><br />
                    <span className="text-[#8B949E]"># Intercept before model execution</span>
                    <br />
                    <span className="text-[#FF7B72]">def</span> <span className="text-[#D2A8FF]">process_intent</span><span className="text-[#C9D1D9]">(user_msg):</span>
                    <br />
                    <span className="text-[#C9D1D9]">    decision = guard.inspect(</span>
                    <br />
                    <span className="text-[#C9D1D9]">        prompt=user_msg,</span>
                    <br />
                    <span className="text-[#C9D1D9]">        action=</span><span className="text-[#A5D6FF]">&quot;database_query&quot;</span>
                    <br />
                    <span className="text-[#C9D1D9]">    )</span>
                    <br /><br />
                    <span className="text-[#FF7B72]">    if</span> <span className="text-[#C9D1D9]">decision.is_blocked:</span>
                    <br />
                    <span className="text-[#FF7B72]">        return</span> <span className="text-[#A5D6FF]">&quot;Security Policy Violation&quot;</span>
                    <br /><br />
                    <span className="text-[#C9D1D9]">    </span><span className="text-[#8B949E]"># Safe to proceed...</span>
                    <br />
                    <span className="text-[#C9D1D9]">    return llm.execute(user_msg)</span>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-32 px-6 bg-[#050a1a] border-t border-border/30 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Industrial Security. <br/> Transparent Pricing.</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-background border-border/40 hover:border-border/80 transition-colors">
              <CardHeader className="p-8 pb-6">
                <CardTitle className="text-2xl font-bold text-foreground/90">Developer</CardTitle>
                <div className="my-4 flex items-baseline gap-1"><span className="text-5xl font-bold">$0</span><span className="text-muted-foreground font-medium">/mo</span></div>
                <CardDescription className="text-base text-muted-foreground/80">For hobbyists securing early prototypes.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>10,000 requests/mo</span></li>
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>Standard Firewall</span></li>
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>7-day Log Retention</span></li>
                </ul>
                <Button className="w-full h-12 border-border/50 hover:bg-secondary" variant="outline">Start Free</Button>
              </CardContent>
            </Card>

            <Card className="bg-secondary/40 border-primary/50 relative shadow-[0_0_30px_rgba(251,188,36,0.1)] transform md:-translate-y-4">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <div className="absolute -top-3 inset-x-0 flex justify-center">
                <span className="bg-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wider">Production Choice</span>
              </div>
              <CardHeader className="p-8 pb-6">
                <CardTitle className="text-2xl font-bold text-white">Pro</CardTitle>
                <div className="my-4 flex items-baseline gap-1"><span className="text-5xl font-bold text-white">$49</span><span className="text-muted-foreground font-medium">/mo</span></div>
                <CardDescription className="text-base text-white/70">For startups with real user traffic.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> <span className="font-medium">100,000 requests/mo</span></li>
                  <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Advanced Rules Engine</span></li>
                  <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Custom Threat Rules</span></li>
                  <li className="flex items-center gap-3 text-white/90"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>30-day Log Retention</span></li>
                </ul>
                <Button className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-[0_0_20px_rgba(251,188,36,0.2)]">Deploy Pro</Button>
              </CardContent>
            </Card>

            <Card className="bg-background border-border/40 hover:border-border/80 transition-colors">
              <CardHeader className="p-8 pb-6">
                <CardTitle className="text-2xl font-bold text-foreground/90">Enterprise</CardTitle>
                <div className="my-4 flex items-baseline gap-1"><span className="text-5xl font-bold">$299</span><span className="text-muted-foreground font-medium">/mo</span></div>
                <CardDescription className="text-base text-muted-foreground/80">For high-volume, mission-critical ops.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>1M+ requests/mo</span></li>
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>Audit Logs & RBAC</span></li>
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>Dedicated Node Pool</span></li>
                  <li className="flex items-center gap-3 text-muted-foreground"><CheckCircle2 className="w-5 h-5 text-primary/70" /> <span>Priority Slack Connect</span></li>
                </ul>
                <Button className="w-full h-12 border-border/50 hover:bg-secondary" variant="outline">Contact Sales</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/30 bg-[#020617] text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-primary" />
          <span className="font-bold text-xl tracking-tight">AgentGuard</span>
        </div>
        <p className="text-muted-foreground text-sm font-medium">The Firewall for the AI Era.</p>
      </footer>
    </div>
  );
}
