import { Shield, ChevronRight, Lock, Key, FileCode, CheckCircle2, AlertTriangle, ShieldAlert, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-x-hidden font-sans">
      {/* 1. Hero */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center justify-center p-3 bg-secondary/50 rounded-2xl mb-8 border border-border/50 shadow-lg">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-br from-white to-white/70">
            Make your AI app safe for<br className="hidden md:block" /> real users in 2 minutes.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            AgentGuard is a real-time safety and monitoring layer for AI-powered apps. Block prompt injections, enforce least-privilege, and ship with confidence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="h-14 px-8 text-lg font-medium bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto shadow-[0_0_40px_rgba(251,191,36,0.3)]">
              Start Free
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-medium w-full sm:w-auto border-border/50 hover:bg-secondary/50">
              Read Docs
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Shared Responsibility Stack */}
      <section className="py-24 px-6 bg-secondary/20 border-y border-border/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">The Security Stack</h2>
            <p className="text-muted-foreground italic">&quot;Security is a shared responsibility model.&quot; — Luis Héctor Chávez, Replit CTO</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="p-6 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between animate-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/20 rounded-lg"><ShieldAlert className="w-6 h-6 text-primary" /></div>
                <div>
                  <h3 className="font-semibold text-lg">AgentGuard (Your Responsibility)</h3>
                  <p className="text-muted-foreground text-sm">Prompt Injection Defense, Access Control, Least-Privilege Rules</p>
                </div>
              </div>
              <Badge variant="outline" className="text-primary border-primary/50">You handle this</Badge>
            </div>

            <div className="h-8 flex items-center justify-center">
              <div className="w-px h-full bg-border border-dashed" />
            </div>

            <div className="p-6 rounded-xl border border-border/50 bg-secondary/30 flex items-center justify-between opacity-80">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-emerald-500/20 rounded-lg"><CheckCircle2 className="w-6 h-6 text-emerald-500" /></div>
                <div>
                  <h3 className="font-semibold text-lg text-emerald-50">Web Application Firewall</h3>
                  <p className="text-emerald-500/70 text-sm">DDoS protection, rate limiting</p>
                </div>
              </div>
              <span className="text-emerald-500/70 text-sm font-medium">Handled by Replit</span>
            </div>

            <div className="p-6 rounded-xl border border-border/50 bg-secondary/30 flex items-center justify-between opacity-70">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-emerald-500/20 rounded-lg"><CheckCircle2 className="w-6 h-6 text-emerald-500" /></div>
                <div>
                  <h3 className="font-semibold text-lg text-emerald-50">Dev/Prod Databases</h3>
                  <p className="text-emerald-500/70 text-sm">Encrypted at rest, isolated access</p>
                </div>
              </div>
              <span className="text-emerald-500/70 text-sm font-medium">Handled by Replit</span>
            </div>

            <div className="p-6 rounded-xl border border-border/50 bg-secondary/30 flex items-center justify-between opacity-60">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-emerald-500/20 rounded-lg"><CheckCircle2 className="w-6 h-6 text-emerald-500" /></div>
                <div>
                  <h3 className="font-semibold text-lg text-emerald-50">Infrastructure & Sandboxing</h3>
                  <p className="text-emerald-500/70 text-sm">Secure container isolation</p>
                </div>
              </div>
              <span className="text-emerald-500/70 text-sm font-medium">Handled by Replit</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shared Responsibility Moment */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-16 tracking-tight">The 2 Rules for Vibecoders</h2>
          
          <div className="grid md:grid-cols-2 gap-8 mb-20 text-left">
            <Card className="bg-secondary/20 border-border/50">
              <CardHeader>
                <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mb-4">
                  <Key className="w-6 h-6 text-destructive" />
                </div>
                <CardTitle className="text-xl">Rule 1</CardTitle>
                <CardDescription className="text-base text-foreground mt-2">Never paste API keys into the AI chat.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-secondary/20 border-border/50">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Rule 2</CardTitle>
                <CardDescription className="text-base text-foreground mt-2">Explicitly define who can access your data — the AI doesn&apos;t know your business logic.</CardDescription>
              </CardHeader>
            </Card>
          </div>

          <p className="text-3xl font-medium text-primary">But what happens when real users arrive?</p>
        </div>
      </section>

      {/* 4. The 4 Gaps */}
      <section className="py-24 px-6 bg-secondary/10">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-background border-border/50 hover:border-primary/50 transition-colors duration-300">
              <CardHeader>
                <Badge className="w-fit mb-4 bg-secondary text-secondary-foreground">Access control for non-technical builders</Badge>
                <CardTitle className="text-2xl mb-2">Rules Engine</CardTitle>
                <CardDescription className="text-base">Define declarative rules for what the AI can and cannot do, without writing complex middleware.</CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-background border-border/50 hover:border-primary/50 transition-colors duration-300">
              <CardHeader>
                <Badge className="w-fit mb-4 bg-secondary text-secondary-foreground">Prompt injection defence</Badge>
                <CardTitle className="text-2xl mb-2">AI Firewall</CardTitle>
                <CardDescription className="text-base">Real-time scanning of all incoming user prompts to block malicious instructions before they hit your LLM.</CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-background border-border/50 hover:border-primary/50 transition-colors duration-300">
              <CardHeader>
                <Badge className="w-fit mb-4 bg-secondary text-secondary-foreground">&quot;Kid with a wallet&quot; permissions</Badge>
                <CardTitle className="text-2xl mb-2">Least-Privilege Gating</CardTitle>
                <CardDescription className="text-base">Give agents exact, granular permissions for specific actions, rather than god-mode access to your whole app.</CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-background border-border/50 hover:border-primary/50 transition-colors duration-300">
              <CardHeader>
                <Badge className="w-fit mb-4 bg-secondary text-secondary-foreground">Threat modelling for vibecoders</Badge>
                <CardTitle className="text-2xl mb-2">AI Advisor</CardTitle>
                <CardDescription className="text-base">Automated security reviews of your architecture to catch vulnerabilities you didn&apos;t know existed.</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center">4 lines of code. Total protection.</h2>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              {[
                { step: 1, title: "Initialize the client", desc: "Drop the AgentGuard SDK into your app." },
                { step: 2, title: "Wrap your agent calls", desc: "Route requests through the firewall." },
                { step: 3, title: "Define rules", desc: "Set access controls in the dashboard." },
                { step: 4, title: "Monitor", desc: "Watch threats get blocked in real-time." }
              ].map((s) => (
                <div key={s.step} className="flex gap-6">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary border border-border/50">
                    {s.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{s.title}</h3>
                    <p className="text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-[#0D1117] rounded-xl border border-border/50 overflow-hidden shadow-2xl">
              <div className="flex items-center px-4 py-3 bg-[#161B22] border-b border-white/10">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <span className="ml-4 text-xs font-mono text-white/40">app.py</span>
              </div>
              <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto">
                <pre>
                  <span className="text-[#FF7B72]">from</span> <span className="text-[#C9D1D9]">agentguard</span> <span className="text-[#FF7B72]">import</span> <span className="text-[#C9D1D9]">Guard</span>
                  <br /><br />
                  <span className="text-[#8B949E]"># 1. Initialize</span>
                  <br />
                  <span className="text-[#C9D1D9]">guard = Guard(api_key=</span><span className="text-[#A5D6FF]">&quot;ag_live_...&quot;</span><span className="text-[#C9D1D9]">)</span>
                  <br /><br />
                  <span className="text-[#8B949E]"># 2. Check prompt before processing</span>
                  <br />
                  <span className="text-[#FF7B72]">def</span> <span className="text-[#D2A8FF]">handle_message</span><span className="text-[#C9D1D9]">(user_msg):</span>
                  <br />
                  <span className="text-[#C9D1D9]">    decision = guard.check(</span>
                  <br />
                  <span className="text-[#C9D1D9]">        prompt=user_msg,</span>
                  <br />
                  <span className="text-[#C9D1D9]">        action=</span><span className="text-[#A5D6FF]">&quot;db_query&quot;</span>
                  <br />
                  <span className="text-[#C9D1D9]">    )</span>
                  <br /><br />
                  <span className="text-[#FF7B72]">    if</span> <span className="text-[#C9D1D9]">decision.action == </span><span className="text-[#A5D6FF]">&quot;block&quot;</span><span className="text-[#C9D1D9]">:</span>
                  <br />
                  <span className="text-[#FF7B72]">        return</span> <span className="text-[#A5D6FF]">&quot;Action blocked by security policy.&quot;</span>
                  <br /><br />
                  <span className="text-[#C9D1D9]">    </span><span className="text-[#8B949E]"># Continue to LLM...</span>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Origin Story */}
      <section className="py-24 px-6 bg-secondary/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-10">This is the conversation that started it.</h2>
          <div className="aspect-video w-full bg-secondary rounded-xl border border-border/50 flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer shadow-xl">
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
            <div className="w-20 h-14 bg-red-600 rounded-xl flex items-center justify-center z-20 group-hover:scale-105 transition-transform shadow-lg">
              <div className="w-0 h-0 border-y-[10px] border-y-transparent border-l-[16px] border-l-white ml-1" />
            </div>
            <div className="absolute bottom-4 left-6 z-20 text-left">
              <p className="font-semibold text-white drop-shadow-md">Replit Buildathon Kickoff</p>
              <p className="text-sm text-white/80 drop-shadow-md">with Luis Héctor Chávez & Raymmar</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. What's coming next */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">Roadmap</Badge>
            <h2 className="text-4xl font-bold">What&apos;s coming next</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-secondary/10 border-border/50 relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <Badge variant="outline" className="border-primary/50 text-primary">Soon</Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-xl mb-4">Agent Mode Toggle</CardTitle>
                <CardDescription className="text-base text-foreground/80 mb-6">
                  &quot;Like giving a child money for one specific thing — not your whole wallet.&quot; <br/><span className="text-muted-foreground">— Inspired by Raymmar</span>
                </CardDescription>
                <div className="p-4 bg-background rounded-lg border border-border/50 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Read-Only Mode</p>
                    <p className="text-xs text-muted-foreground">Agent can query data but not modify</p>
                  </div>
                  <div className="w-12 h-6 bg-primary rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-primary-foreground rounded-full" />
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card className="bg-secondary/10 border-border/50 relative">
               <div className="absolute top-4 right-4">
                <Badge variant="outline" className="border-border text-muted-foreground">Q3 2025</Badge>
              </div>
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                </div>
                <CardTitle className="text-xl">Shared Threat Intelligence</CardTitle>
                <CardDescription className="text-base">Global network of blocked injections instantly protects all AgentGuard workspaces.</CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-secondary/10 border-border/50 relative">
               <div className="absolute top-4 right-4">
                <Badge variant="outline" className="border-border text-muted-foreground">Q4 2025</Badge>
              </div>
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <FileCode className="w-5 h-5 text-muted-foreground" />
                </div>
                <CardTitle className="text-xl">Verified Apps Directory</CardTitle>
                <CardDescription className="text-base">Public registry of AI applications that meet AgentGuard security standards.</CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-secondary/10 border-border/50 relative">
               <div className="absolute top-4 right-4">
                <Badge variant="outline" className="border-border text-muted-foreground">Q4 2025</Badge>
              </div>
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <Cpu className="w-5 h-5 text-muted-foreground" />
                </div>
                <CardTitle className="text-xl">One-click Threat Modelling</CardTitle>
                <CardDescription className="text-base">Automated analysis of your architecture to identify potential vulnerabilities.</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* 8. Pricing */}
      <section className="py-24 px-6 bg-secondary/10 border-t border-border/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Simple, transparent pricing</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-background border-border/50">
              <CardHeader>
                <CardTitle className="text-2xl">Free</CardTitle>
                <div className="my-4"><span className="text-4xl font-bold">$0</span><span className="text-muted-foreground">/mo</span></div>
                <CardDescription>For hobbyists and side projects.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>10,000 requests/mo</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Basic Firewall</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Community Support</span></li>
                </ul>
                <Button className="w-full" variant="outline">Start Free</Button>
              </CardContent>
            </Card>

            <Card className="bg-secondary/30 border-primary shadow-[0_0_30px_rgba(251,191,36,0.1)] relative">
              <div className="absolute -top-4 inset-x-0 flex justify-center">
                <Badge className="bg-primary text-primary-foreground font-semibold px-3 py-1">Most Popular</Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-2xl">Pro</CardTitle>
                <div className="my-4"><span className="text-4xl font-bold">$49</span><span className="text-muted-foreground">/mo</span></div>
                <CardDescription>For serious indie hackers.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>100,000 requests/mo</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Advanced Rules Engine</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Priority Support</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Custom Threat Rules</span></li>
                </ul>
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Upgrade to Pro</Button>
              </CardContent>
            </Card>

            <Card className="bg-background border-border/50">
              <CardHeader>
                <CardTitle className="text-2xl">Team</CardTitle>
                <div className="my-4"><span className="text-4xl font-bold">$199</span><span className="text-muted-foreground">/mo</span></div>
                <CardDescription>For production startups.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>1M+ requests/mo</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Audit Logs</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>RBAC</span></li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-primary" /> <span>Dedicated Slack Channel</span></li>
                </ul>
                <Button className="w-full" variant="outline">Contact Sales</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="py-12 border-t border-border/50 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-semibold text-lg">AgentGuard</span>
        </div>
        <p className="text-muted-foreground text-sm">Built in 24 hours for the Replit Buildathon — May 2025</p>
      </footer>
    </div>
  );
}
