import React from "react";
import { ShieldCheck, ArrowRight, Play, CheckCircle2, Activity } from "lucide-react";

export function Fusion() {
  return (
    <div className="min-h-screen w-full fusion-bg fusion-sans selection:bg-[#4338ca] selection:text-white overflow-hidden flex flex-col relative">
      <style dangerouslySetInnerHTML={{
        __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Fraunces:ital,opsz,wght@1,9..144,300;1,9..144,400&family=JetBrains+Mono:wght@400;500&display=swap');
        
        .fusion-sans { font-family: 'Inter', sans-serif; letter-spacing: -0.01em; }
        .fusion-serif { font-family: 'Fraunces', serif; }
        .fusion-mono { font-family: 'JetBrains Mono', monospace; }
        
        .fusion-bg { background-color: #fdfdfc; color: #0a0a0a; }
        .fusion-warm-bg { background-color: #faf5ee; color: #2c1e16; }
        
        .fusion-dark-glass { 
          background: linear-gradient(145deg, #161616 0%, #0d0d0d 100%); 
          box-shadow: 0 40px 80px -20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.08); 
          color: #f0f0f0; 
        }
        
        .fusion-aurora {
          position: absolute;
          width: 1000px;
          height: 600px;
          background: radial-gradient(ellipse at center, rgba(67, 56, 202, 0.05) 0%, rgba(245, 130, 31, 0.02) 40%, transparent 70%);
          top: -100px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
          z-index: 0;
          filter: blur(60px);
        }

        .fusion-hairline { border: 1px solid rgba(0,0,0,0.06); }
        .fusion-hairline-t { border-top: 1px solid rgba(0,0,0,0.06); }
        .fusion-hairline-b { border-bottom: 1px solid rgba(0,0,0,0.06); }
        
        .fusion-accent { color: #4338ca; }
        .fusion-accent-bg { background-color: #4338ca; }
        
        .fade-in-up {
          opacity: 0;
          transform: translateY(20px);
          animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        @keyframes fadeInUp {
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Nav */}
      <header className="w-full flex items-center justify-between px-8 py-5 fusion-hairline-b sticky top-0 bg-[#fdfdfc]/80 backdrop-blur-xl z-50">
        <div className="flex items-center gap-2">
          <ShieldCheck size={22} strokeWidth={2} className="fusion-accent" />
          <span className="font-semibold text-lg tracking-tight">AgentGuard</span>
        </div>
        
        <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-neutral-500">
          <a href="#" className="hover:text-neutral-900 transition-colors">Features</a>
          <a href="#" className="hover:text-neutral-900 transition-colors">How it works</a>
          <a href="#" className="hover:text-neutral-900 transition-colors">Pricing</a>
        </nav>
        
        <div className="flex items-center gap-5">
          <a href="#" className="text-[14px] font-medium text-neutral-500 hover:text-neutral-900 transition-colors hidden sm:block">Log in</a>
          <button className="fusion-accent-bg text-white px-4 py-2 rounded-full font-medium text-[14px] hover:opacity-90 transition-opacity shadow-sm">
            Sign up
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative">
        <div className="fusion-aurora" />
        
        {/* HERO SECTION */}
        <section className="relative pt-28 pb-32 px-6 flex flex-col items-center text-center z-10">
          <div className="fade-in-up" style={{ animationDelay: '0ms' }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full fusion-hairline bg-white/50 text-[13px] font-medium text-neutral-600 mb-12 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full fusion-accent-bg animate-pulse"></span>
              Built for Replit Buildathon <span className="opacity-40 px-1">·</span> Free forever
            </div>
          </div>
          
          <h1 className="text-6xl sm:text-7xl lg:text-[5.5rem] tracking-[-0.03em] leading-[1.05] mb-8 text-[#111] max-w-5xl fade-in-up" style={{ animationDelay: '100ms' }}>
            <span className="font-medium">Secure Every AI Action.</span><br />
            <span className="fusion-serif italic text-neutral-400 font-light pr-4">Instantly.</span>
          </h1>
          
          <p className="text-[19px] sm:text-[21px] text-neutral-500 leading-relaxed mb-12 max-w-2xl font-light fade-in-up" style={{ animationDelay: '200ms' }}>
            AgentGuard is a real-time firewall for AI agents. Intercept every action before it can leak your data, break your app's logic, or let attackers hijack your agent pipeline.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 w-full sm:w-auto fade-in-up" style={{ animationDelay: '300ms' }}>
            <button className="w-full sm:w-auto fusion-accent-bg text-white h-14 px-8 rounded-full font-medium text-[16px] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-indigo-500/20">
              Start protecting my app in 2 minutes
              <ArrowRight size={18} />
            </button>
            <button className="w-full sm:w-auto bg-white text-neutral-800 h-14 px-8 rounded-full font-medium text-[16px] flex items-center justify-center gap-2 hover:bg-neutral-50 transition-colors fusion-hairline shadow-sm">
              <Play size={18} className="fill-current" />
              View Demo
            </button>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 fade-in-up" style={{ animationDelay: '400ms' }}>
            <div className="flex items-center gap-2 text-neutral-400 text-[14px] font-medium">
              <CheckCircle2 size={16} /> Works with Replit
            </div>
            <div className="flex items-center gap-2 text-neutral-400 text-[14px] font-medium">
              <CheckCircle2 size={16} /> Works with OpenAI / Claude / Gemini
            </div>
            <div className="flex items-center gap-2 text-neutral-400 text-[14px] font-medium">
              <CheckCircle2 size={16} /> No code required
            </div>
          </div>
        </section>

        {/* DARK GLASS LOG SECTION */}
        <section className="px-6 pb-32 flex justify-center z-10 relative">
          <div className="w-full max-w-4xl fusion-dark-glass rounded-2xl overflow-hidden fade-in-up" style={{ animationDelay: '500ms' }}>
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-neutral-400" />
                <span className="text-[11px] fusion-mono font-semibold tracking-widest text-neutral-400 uppercase">Live Protection Log</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[11px] fusion-mono text-neutral-500">ID: AG-8X91</span>
              </div>
            </div>
            
            <div className="p-3">
              {[
                { label: "Prompt Injection Attempt", outcome: "Blocked", risk: "high" },
                { label: "External API anomaly", outcome: "Stopped", risk: "high" },
                { label: "Unsafe tool call detected", outcome: "Prevented", risk: "medium" },
                { label: "Data exfiltration pattern", outcome: "Blocked", risk: "high" },
                { label: "Privilege escalation attempt", outcome: "Blocked", risk: "high" },
                { label: "App status", outcome: "Protected", risk: "low" },
              ].map((log, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/[0.04] transition-colors group">
                  <div className="flex items-center gap-4">
                    <span className="text-[13px] fusion-mono text-neutral-300 group-hover:text-white transition-colors">{log.label}</span>
                  </div>
                  <span className="text-[11px] fusion-mono font-medium px-2.5 py-1 rounded-full" style={{
                    backgroundColor: log.risk === 'low' ? 'rgba(16, 185, 129, 0.15)' : log.risk === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: log.risk === 'low' ? '#34d399' : log.risk === 'medium' ? '#fbbf24' : '#f87171',
                    border: `1px solid ${log.risk === 'low' ? 'rgba(16, 185, 129, 0.3)' : log.risk === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                  }}>
                    {log.outcome}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WARM CTO SECTION */}
        <section className="fusion-warm-bg w-full py-32 px-6 fusion-hairline-t">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            <div className="flex flex-col items-start max-w-xl">
              <span className="text-[12px] fusion-mono font-semibold tracking-widest text-[#d97757] uppercase mb-6">Where this idea came from</span>
              <h3 className="fusion-serif text-4xl sm:text-5xl font-normal leading-tight mb-8">
                Hear it from <br />Replit's CTO
              </h3>
              <p className="text-[18px] text-[#5c4a42] leading-relaxed font-light mb-8">
                Luis Héctor Chávez explains the architecture behind securing autonomous agents and why a dedicated firewall layer is essential for production deployments.
              </p>
            </div>
            
            <div className="relative w-full aspect-video rounded-2xl bg-[#2c1e16] overflow-hidden group cursor-pointer shadow-2xl shadow-[#2c1e16]/20">
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors duration-500" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transform group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300">
                  <Play size={24} className="fill-current ml-1" />
                </div>
              </div>
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white/90 font-medium text-sm">
                <span className="tracking-wide">Building Secure Agents</span>
                <span className="fusion-mono text-xs bg-black/40 px-2 py-1 rounded backdrop-blur-md border border-white/10">02:14</span>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
