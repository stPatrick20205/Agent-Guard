import React from "react";
import { Shield, ArrowRight, Play, CheckCircle2, Activity } from "lucide-react";

export function Apple() {
  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

        .apple-bg {
          background-color: #000000;
          color: #f5f5f7;
          font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .apple-text-gradient {
          background: linear-gradient(180deg, #fff 0%, #a1a1a6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .apple-accent-gradient {
          background: linear-gradient(135deg, #0071e3 0%, #4facfe 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .device-frame {
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 40px rgba(0,0,0,0.8), 0 0 80px rgba(0, 113, 227, 0.15);
          transform: perspective(1200px) rotateX(4deg) translateY(0);
          transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.6s ease;
        }
        
        .device-frame:hover {
          transform: perspective(1200px) rotateX(0deg) translateY(-8px);
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2), 0 30px 60px rgba(0,0,0,0.9), 0 0 100px rgba(0, 113, 227, 0.25);
        }

        .nav-link {
          color: #f5f5f7;
          opacity: 0.8;
          transition: opacity 0.2s;
          font-size: 12px;
          letter-spacing: -0.01em;
        }
        .nav-link:hover {
          opacity: 1;
        }

        .aurora-bg {
          position: absolute;
          top: -10%;
          left: 50%;
          transform: translateX(-50%);
          width: 900px;
          height: 700px;
          background: radial-gradient(circle at 50% 40%, rgba(0, 113, 227, 0.15) 0%, rgba(0, 0, 0, 0) 70%);
          pointer-events: none;
          z-index: 0;
        }
      `}} />

      <div className="apple-bg min-h-screen w-full flex flex-col relative overflow-hidden">
        {/* Navigation */}
        <header className="w-full z-50 bg-[#000000]/80 backdrop-blur-md border-b border-white/10 fixed top-0">
          <div className="max-w-[980px] mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Shield className="w-5 h-5" />
              <span className="font-semibold text-[15px] tracking-tight">AgentGuard</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="nav-link text-[13px]">Features</a>
              <a href="#how-it-works" className="nav-link text-[13px]">How it works</a>
              <a href="#pricing" className="nav-link text-[13px]">Pricing</a>
            </nav>
            <div className="flex items-center gap-5">
              <a href="#login" className="nav-link text-[13px] hidden sm:block">
                Log in
              </a>
              <button className="bg-[#f5f5f7] text-black px-3.5 py-1.5 rounded-full text-[13px] font-medium hover:bg-white transition-colors">
                Sign up
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center pt-36 pb-32 relative z-10 w-full">
          <div className="aurora-bg" />

          {/* Hero Section */}
          <section className="w-full max-w-[1024px] mx-auto px-6 flex flex-col items-center text-center relative z-10">
            <h1 className="text-[64px] sm:text-[86px] lg:text-[96px] leading-[1.05] tracking-[-0.04em] mb-6 font-semibold max-w-4xl mx-auto">
              <span className="text-[#f5f5f7] font-medium">Secure Every AI Action.</span><br />
              <span className="apple-accent-gradient font-bold">Instantly.</span>
            </h1>

            <p className="text-[21px] sm:text-[24px] leading-[1.4] text-[#a1a1a6] mb-12 max-w-[720px] mx-auto font-light tracking-tight">
              AgentGuard is a real-time firewall for AI agents. Intercept every action before it can leak your data, break your app's logic, or let attackers hijack your agent pipeline.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16 w-full">
              <button className="bg-[#0071e3] text-white h-14 px-8 rounded-full text-[17px] font-semibold flex items-center justify-center gap-2 hover:bg-[#0077ED] transition-colors w-full sm:w-auto shadow-lg shadow-blue-500/20">
                Start protecting my app in 2 minutes
                <ArrowRight className="w-5 h-5 ml-1" />
              </button>
              <button className="text-[#2997ff] text-[17px] font-medium flex items-center justify-center gap-1.5 hover:underline w-full sm:w-auto">
                View Demo <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
              </button>
            </div>

            {/* Trust Strip */}
            <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 mb-28 text-[#86868b] text-[12px] uppercase tracking-[0.15em] font-semibold">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 opacity-70" />
                Works with Replit
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 opacity-70" />
                Works with OpenAI / Claude / Gemini
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 opacity-70" />
                No code required
              </div>
            </div>

            {/* Floating Device Frame (Live Protection Log) */}
            <div className="w-full max-w-[860px] mx-auto mb-32 relative">
              <div className="device-frame bg-[#1d1d1f] rounded-2xl overflow-hidden border border-[#424245]">
                {/* Header */}
                <div className="px-6 py-4 border-b border-[#424245] flex items-center justify-between bg-[#1d1d1f]/80 backdrop-blur z-10 relative">
                  <div className="flex items-center gap-2.5">
                    <Activity className="w-4 h-4 text-[#f5f5f7]" />
                    <span className="text-[12px] font-medium tracking-widest text-[#f5f5f7]">LIVE PROTECTION LOG</span>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                    <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                    <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                  </div>
                </div>
                
                {/* Log Content */}
                <div className="p-3 sm:p-5 flex flex-col gap-1.5 bg-[#000000]">
                  {[
                    { label: "Prompt Injection Attempt", outcome: "Blocked", isThreat: true },
                    { label: "External API anomaly", outcome: "Stopped", isThreat: true },
                    { label: "Unsafe tool call detected", outcome: "Prevented", isThreat: true },
                    { label: "Data exfiltration pattern", outcome: "Blocked", isThreat: true },
                    { label: "Privilege escalation attempt", outcome: "Blocked", isThreat: true },
                    { label: "App status", outcome: "Protected", isThreat: false },
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between px-5 py-3.5 rounded-xl hover:bg-[#1d1d1f] transition-colors group cursor-default">
                      <div className="flex items-center gap-4">
                        <div className={`w-2 h-2 rounded-full ${log.isThreat ? 'bg-[#ff3b30]' : 'bg-[#34c759]'}`} />
                        <span className="text-[15px] text-[#f5f5f7] tracking-tight">{log.label}</span>
                      </div>
                      <span className={`text-[13px] font-semibold px-3 py-1 rounded-md ${
                        log.isThreat 
                          ? 'bg-[#ff3b30]/10 text-[#ff3b30]' 
                          : 'bg-[#34c759]/10 text-[#34c759]'
                      }`}>
                        {log.outcome}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* CTO Video Section */}
          <section className="w-full bg-[#000000] border-t border-white/10 pt-32 pb-16">
            <div className="max-w-[980px] mx-auto px-6 flex flex-col items-center text-center">
              <span className="text-[13px] uppercase tracking-[0.15em] font-semibold text-[#86868b] mb-4">
                Architecture & Vision
              </span>
              <h2 className="text-[44px] sm:text-[56px] leading-[1.05] tracking-[-0.02em] font-semibold mb-6 text-[#f5f5f7]">
                Hear it from Replit's CTO.
              </h2>
              <p className="text-[21px] text-[#a1a1a6] max-w-[640px] mx-auto mb-16 tracking-tight font-light">
                Luis Héctor Chávez explains why autonomous agents need an independent security perimeter, and how AgentGuard fits into the future of software creation.
              </p>

              <div className="w-full max-w-[860px] aspect-video device-frame bg-[#1d1d1f] rounded-3xl overflow-hidden relative group cursor-pointer border border-[#424245]">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500 z-10" />
                <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                  <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                    <Play className="w-8 h-8 text-white ml-1" fill="currentColor" />
                  </div>
                </div>
                <div className="absolute bottom-6 left-8 right-8 flex items-center justify-between text-[#f5f5f7] z-20">
                  <span className="text-[17px] font-medium tracking-tight">Building Secure Agents</span>
                  <span className="text-[14px] font-semibold tracking-wide bg-black/50 px-3 py-1 rounded-full backdrop-blur-md">02:14</span>
                </div>
              </div>
            </div>
          </section>

          <footer className="w-full text-center mt-16 pt-8 border-t border-white/10 max-w-[980px] mx-auto">
            <p className="text-[#86868b] text-[12px] uppercase tracking-[0.15em] font-semibold">
              Built for Replit Buildathon <span className="mx-3 opacity-50">·</span> Free forever
            </p>
          </footer>
        </main>
      </div>
    </>
  );
}
