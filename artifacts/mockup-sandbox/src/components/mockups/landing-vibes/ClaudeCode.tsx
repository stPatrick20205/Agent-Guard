import React from "react";
import { Shield, ArrowRight, Play, CheckCircle2, ShieldAlert } from "lucide-react";

export function ClaudeCode() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');

        .anthropic-bg {
          background-color: #faf7f0; /* Unbleached parchment */
          color: #2c1810; /* Deep coffee-brown */
          font-family: 'Inter', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        .anthropic-serif {
          font-family: 'Fraunces', serif;
          font-optical-sizing: auto;
        }

        .anthropic-mono {
          font-family: 'JetBrains Mono', monospace;
        }

        .anthropic-border {
          border-color: #e8dfc9;
        }

        .anthropic-accent {
          background-color: #d97757;
          color: #ffffff;
        }

        .anthropic-accent-text {
          color: #d97757;
        }
        
        .terminal-bg {
          background-color: #1a1614;
          color: #e6dfd8;
        }
        
        .terminal-border {
          border-color: #3d322b;
        }
        
        .terminal-orange {
          color: #ff8c40;
        }
        
        .terminal-dim {
          color: #8c7c73;
        }
        
        .terminal-green {
          color: #a8d977;
        }

        .terminal-red {
          color: #ff6b6b;
        }
      `}</style>

      <div className="anthropic-bg min-h-screen w-full selection:bg-[#d97757] selection:text-white flex flex-col">
        {/* Navigation */}
        <header className="border-b anthropic-border w-full">
          <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#2c1810]" />
              <span className="font-semibold text-[15px] tracking-tight">AgentGuard</span>
            </div>
            <nav className="hidden md:flex items-center gap-8 text-[14px] text-[#5c4a42]">
              <a href="#features" className="hover:text-[#2c1810] transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-[#2c1810] transition-colors">How it works</a>
              <a href="#pricing" className="hover:text-[#2c1810] transition-colors">Pricing</a>
            </nav>
            <div className="flex items-center gap-4">
              <a href="#login" className="text-[14px] font-medium text-[#5c4a42] hover:text-[#2c1810] transition-colors hidden sm:block">
                Log in
              </a>
              <button className="anthropic-accent px-4 py-2 rounded-md text-[13px] font-medium tracking-wide shadow-sm hover:opacity-90 transition-opacity">
                Sign up
              </button>
            </div>
          </div>
        </header>

        {/* Main Hero Content */}
        <main className="flex-1 flex flex-col items-center pt-24 pb-32">
          
          <div className="max-w-[1400px] mx-auto px-6 w-full grid lg:grid-cols-[1fr_1.1fr] gap-16 lg:gap-24 items-start">
            
            {/* Left Column: Typography & Intent */}
            <div className="flex flex-col pt-8">
              <div className="inline-flex items-center border anthropic-border rounded-full px-3 py-1 mb-8 self-start bg-white/40">
                <span className="text-[12px] font-medium text-[#5c4a42] tracking-wide">
                  Built for Replit Buildathon <span className="mx-2 opacity-40">·</span> Free forever
                </span>
              </div>

              <h1 className="anthropic-serif text-5xl sm:text-6xl lg:text-7xl font-normal leading-[1.05] tracking-tight mb-6">
                Secure Every AI Action. <br />
                <span className="italic font-light">Instantly.</span>
              </h1>

              <p className="text-[17px] sm:text-[19px] leading-relaxed text-[#5c4a42] mb-10 max-w-xl font-light">
                AgentGuard is a real-time firewall for AI agents. Intercept every action before it can leak your data, break your app's logic, or let attackers hijack your agent pipeline.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4 mb-16">
                <button className="anthropic-accent w-full sm:w-auto px-6 py-3.5 rounded-md text-[14.5px] font-medium shadow-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                  Start protecting my app in 2 minutes
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button className="w-full sm:w-auto px-6 py-3.5 rounded-md text-[14.5px] font-medium border anthropic-border text-[#2c1810] hover:bg-[#f0ead8] transition-colors flex items-center justify-center gap-2 bg-white/30">
                  <Play className="w-4 h-4" />
                  View Demo
                </button>
              </div>

              <div className="border-t anthropic-border pt-8">
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] text-[#5c4a42] font-medium tracking-wide">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 opacity-50" />
                    Works with Replit
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 opacity-50" />
                    Works with OpenAI / Claude / Gemini
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 opacity-50" />
                    No code required
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: The Dark Terminal Signature */}
            <div className="flex flex-col gap-10">
              
              {/* Live Protection Terminal */}
              <div className="terminal-bg rounded-lg shadow-2xl border terminal-border overflow-hidden flex flex-col font-mono text-[13px] leading-relaxed">
                <div className="border-b terminal-border px-4 py-3 flex items-center justify-between bg-[#1f1a18]">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                  </div>
                  <div className="terminal-dim text-[11px] uppercase tracking-wider font-semibold">
                    Live Protection Log
                  </div>
                </div>
                
                <div className="p-5 flex flex-col gap-3 anthropic-mono">
                  <div className="flex items-start gap-4">
                    <span className="terminal-dim shrink-0">14:02:11</span>
                    <span className="text-[#e6dfd8] flex-1">Prompt Injection Attempt</span>
                    <span className="terminal-red px-2 border border-[#ff6b6b]/30 bg-[#ff6b6b]/10 rounded text-[11px] font-bold">BLOCKED</span>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="terminal-dim shrink-0">14:02:45</span>
                    <span className="text-[#e6dfd8] flex-1">External API anomaly</span>
                    <span className="terminal-orange px-2 border border-[#ff8c40]/30 bg-[#ff8c40]/10 rounded text-[11px] font-bold">STOPPED</span>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="terminal-dim shrink-0">14:03:12</span>
                    <span className="text-[#e6dfd8] flex-1">Unsafe tool call detected</span>
                    <span className="terminal-orange px-2 border border-[#ff8c40]/30 bg-[#ff8c40]/10 rounded text-[11px] font-bold">PREVENTED</span>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="terminal-dim shrink-0">14:03:58</span>
                    <span className="text-[#e6dfd8] flex-1">Data exfiltration pattern</span>
                    <span className="terminal-red px-2 border border-[#ff6b6b]/30 bg-[#ff6b6b]/10 rounded text-[11px] font-bold">BLOCKED</span>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="terminal-dim shrink-0">14:04:22</span>
                    <span className="text-[#e6dfd8] flex-1">Privilege escalation attempt</span>
                    <span className="terminal-red px-2 border border-[#ff6b6b]/30 bg-[#ff6b6b]/10 rounded text-[11px] font-bold">BLOCKED</span>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="terminal-dim shrink-0">14:05:00</span>
                    <span className="text-[#e6dfd8] flex-1">App status</span>
                    <span className="terminal-green px-2 border border-[#a8d977]/30 bg-[#a8d977]/10 rounded text-[11px] font-bold">PROTECTED</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="terminal-orange">❯</span>
                    <span className="animate-pulse terminal-dim">Monitoring agent pipeline...</span>
                  </div>
                </div>
              </div>

              {/* Video Section */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 mb-1">
                  <div className="h-px bg-[#e8dfc9] flex-1" />
                  <span className="text-[11px] uppercase tracking-widest font-semibold text-[#8c7a70]">
                    Where this idea came from
                  </span>
                </div>
                
                <h3 className="anthropic-serif text-2xl">Hear it from Replit's CTO</h3>
                <p className="text-[15px] text-[#5c4a42] font-light leading-relaxed mb-2">
                  Luis Héctor Chávez explains the architecture behind securing autonomous agents and why a dedicated firewall layer is essential for production deployments.
                </p>

                <div className="aspect-video bg-[#1a1614] rounded-lg border anthropic-border relative flex items-center justify-center group cursor-pointer overflow-hidden shadow-md">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                  <div className="relative z-10 flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 text-white ml-1" />
                    </div>
                    <span className="text-white/80 text-[13px] font-medium tracking-wide">Play Video</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </main>
      </div>
    </>
  );
}
