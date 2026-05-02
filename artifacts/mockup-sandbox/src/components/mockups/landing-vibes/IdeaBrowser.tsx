import React from "react";
import { ShieldCheck, ArrowRight, Play, CheckCircle2, ShieldAlert, Activity, AlertTriangle, Filter, Lock } from "lucide-react";

export function IdeaBrowser() {
  return (
    <div className="min-h-screen w-full bg-white text-[#0a0a0a] font-sans selection:bg-[#0055ff] selection:text-white overflow-hidden flex flex-col">
      <style dangerouslySetInnerHTML={{
        __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
        
        .font-sans { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        
        .hairline-border {
          border: 1px solid #e5e5e5;
        }
        
        .accent-color {
          color: #0055FF;
        }
        
        .accent-bg {
          background-color: #0055FF;
        }
        
        .ticker-mask {
          mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
        }
        
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
      `}} />

      {/* Nav */}
      <header className="w-full flex items-center justify-between px-8 py-5 hairline-border border-x-0 border-t-0 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg accent-bg flex items-center justify-center text-white">
            <ShieldCheck size={20} strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-lg tracking-tight">AgentGuard</span>
        </div>
        
        <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#525252]">
          <a href="#" className="hover:text-[#0a0a0a] transition-colors">Features</a>
          <a href="#" className="hover:text-[#0a0a0a] transition-colors">How it works</a>
          <a href="#" className="hover:text-[#0a0a0a] transition-colors">Pricing</a>
        </nav>
        
        <div className="flex items-center gap-5">
          <a href="#" className="text-[15px] font-medium text-[#525252] hover:text-[#0a0a0a] transition-colors hidden sm:block">Log in</a>
          <button className="accent-bg text-white px-4 py-2 rounded-md font-medium text-[15px] hover:bg-[#0044cc] transition-colors shadow-sm">
            Sign up
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="flex-1 px-8 pt-24 pb-20 max-w-7xl mx-auto w-full grid lg:grid-cols-[1fr_480px] gap-20 items-center">
          
          {/* Left Column */}
          <div className="flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full hairline-border bg-[#fafafa] text-xs font-medium text-[#525252] mb-8">
              <span className="w-2 h-2 rounded-full accent-bg animate-pulse"></span>
              Built for Replit Buildathon · Free forever
            </div>
            
            <h1 className="text-6xl sm:text-7xl font-semibold tracking-[-0.04em] leading-[1.05] mb-6 text-[#0a0a0a]">
              Secure Every <br />AI Action. <span className="text-[#a3a3a3]">Instantly.</span>
            </h1>
            
            <p className="text-xl text-[#525252] leading-relaxed mb-10 max-w-xl font-medium tracking-tight">
              AgentGuard is a real-time firewall for AI agents. Intercept every action before it can leak your data, break your app's logic, or let attackers hijack your agent pipeline.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-16 w-full sm:w-auto">
              <button className="w-full sm:w-auto accent-bg text-white h-12 px-6 rounded-md font-medium text-[15px] flex items-center justify-center gap-2 hover:bg-[#0044cc] transition-colors shadow-sm">
                Start protecting my app in 2 minutes
                <ArrowRight size={18} />
              </button>
              <button className="w-full sm:w-auto bg-white text-[#0a0a0a] h-12 px-6 rounded-md font-medium text-[15px] flex items-center justify-center gap-2 hover:bg-[#fafafa] transition-colors hairline-border shadow-sm">
                <Play size={18} className="fill-current" />
                View Demo
              </button>
            </div>
            
            {/* Trust Strip */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-8 hairline-border border-x-0 border-b-0 border-t w-full">
              <div className="flex items-center gap-2 text-[#737373] text-[13px] font-medium">
                <CheckCircle2 size={16} /> Works with Replit
              </div>
              <div className="flex items-center gap-2 text-[#737373] text-[13px] font-medium">
                <CheckCircle2 size={16} /> Works with OpenAI / Claude / Gemini
              </div>
              <div className="flex items-center gap-2 text-[#737373] text-[13px] font-medium">
                <CheckCircle2 size={16} /> No code required
              </div>
            </div>
          </div>
          
          {/* Right Column */}
          <div className="flex flex-col gap-8 w-full">
            {/* Protection Log */}
            <div className="hairline-border rounded-xl bg-white shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-3 bg-[#fafafa] hairline-border border-x-0 border-t-0 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-[#525252]" />
                  <span className="text-[11px] font-mono font-semibold tracking-wider text-[#525252]">LIVE PROTECTION LOG</span>
                </div>
                <span className="text-[11px] font-mono text-[#a3a3a3]">ID: AG-8X91</span>
              </div>
              <div className="p-2 flex flex-col gap-1">
                {[
                  { label: "Prompt Injection Attempt", outcome: "Blocked", risk: "high" },
                  { label: "External API anomaly", outcome: "Stopped", risk: "high" },
                  { label: "Unsafe tool call detected", outcome: "Prevented", risk: "medium" },
                  { label: "Data exfiltration pattern", outcome: "Blocked", risk: "high" },
                  { label: "Privilege escalation attempt", outcome: "Blocked", risk: "high" },
                  { label: "App status", outcome: "Protected", risk: "low" },
                ].map((log, i) => (
                  <div key={i} className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-[#fafafa] transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full" style={{
                        backgroundColor: log.risk === 'high' ? '#ef4444' : log.risk === 'medium' ? '#f59e0b' : '#10b981'
                      }} />
                      <span className="text-[13px] font-mono text-[#404040] group-hover:text-[#0a0a0a] transition-colors">{log.label}</span>
                    </div>
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-sm" style={{
                      backgroundColor: log.risk === 'low' ? '#ecfdf5' : '#fee2e2',
                      color: log.risk === 'low' ? '#047857' : '#b91c1c',
                      border: `1px solid ${log.risk === 'low' ? '#a7f3d0' : '#fecaca'}`
                    }}>
                      {log.outcome}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* CTO Video Block */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-mono font-semibold tracking-wider text-[#a3a3a3] uppercase">Where this idea came from</span>
                <h3 className="text-lg font-semibold text-[#0a0a0a]">Hear it from Replit's CTO</h3>
                <p className="text-sm text-[#525252] leading-relaxed">Luis Héctor Chávez explains why autonomous agents need an independent security perimeter.</p>
              </div>
              <div className="relative w-full aspect-video rounded-xl bg-[#0a0a0a] overflow-hidden group cursor-pointer shadow-md">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white text-[#0a0a0a] flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                    <Play size={20} className="fill-current ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white/90 font-medium text-sm drop-shadow-md">
                  <span>Building Secure Agents</span>
                  <span className="font-mono text-xs bg-black/40 px-2 py-1 rounded backdrop-blur-md">02:14</span>
                </div>
              </div>
            </div>
            
          </div>
        </section>
        
        {/* Threat Ticker */}
        <div className="w-full hairline-border border-x-0 border-b-0 bg-[#fafafa] py-3 mt-auto overflow-hidden ticker-mask">
          <div className="flex w-[200%] animate-scroll">
            {[...Array(2)].map((_, j) => (
              <div key={j} className="flex flex-shrink-0">
                {[
                  { decision: "BLOCK", action: "send_email", reason: "Prompt injection detected", type: "block" },
                  { decision: "ALLOW", action: "db_query", reason: "Passed all checks", type: "allow" },
                  { decision: "BLOCK", action: "api_call", reason: "Sensitive data in payload", type: "block" },
                  { decision: "REVIEW", action: "bulk_send", reason: "55 recipients flagged", type: "review" },
                  { decision: "ALLOW", action: "read_user", reason: "Within policy limits", type: "allow" },
                  { decision: "BLOCK", action: "file_write", reason: "Path traversal attempt", type: "block" },
                  { decision: "BLOCK", action: "shell_exec", reason: "Privilege escalation blocked", type: "block" },
                  { decision: "ALLOW", action: "search_web", reason: "Safe read-only action", type: "allow" },
                ].map((e, i) => (
                  <div key={i} className="flex items-center gap-3 px-6 whitespace-nowrap">
                    <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded-sm"
                      style={{
                        background: e.type === 'block' ? '#fee2e2' : e.type === 'allow' ? '#ecfdf5' : '#fef3c7',
                        color: e.type === 'block' ? '#b91c1c' : e.type === 'allow' ? '#047857' : '#b45309',
                        border: `1px solid ${e.type === 'block' ? '#fecaca' : e.type === 'allow' ? '#a7f3d0' : '#fde68a'}`
                      }}>
                      {e.decision}
                    </span>
                    <span className="font-mono text-xs text-[#525252]">{e.action}</span>
                    <span className="text-xs text-[#737373]">{e.reason}</span>
                    <span className="text-[#d4d4d4] ml-3">·</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
