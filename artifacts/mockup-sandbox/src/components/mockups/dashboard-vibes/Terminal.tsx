import { 
  Terminal as TerminalIcon, LayoutDashboard, Activity, BookOpen, Key, FileCode, Settings, 
  Search, Bell, User, CheckCircle2, XCircle, AlertTriangle, Copy, 
  Zap, ShieldCheck, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Terminal() {
  const timeline = [
    { time: "10:42:15 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d", ip: "192.168.1.42" },
    { time: "10:38:02 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a", ip: "10.0.0.5" },
    { time: "10:15:44 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p", ip: "172.16.0.9" },
    { time: "09:55:12 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r", ip: "10.0.0.5" },
    { time: "09:12:05 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t", ip: "192.168.1.88" },
  ];

  return (
    <div className="flex h-screen bg-[#050505] text-[#4ade80] font-mono overflow-hidden selection:bg-[#4ade80]/30 selection:text-[#4ade80]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap');
        
        .font-mono {
          font-family: 'JetBrains Mono', monospace;
        }

        .crt::before {
          content: " ";
          display: block;
          position: absolute;
          top: 0;
          left: 0;
          bottom: 0;
          right: 0;
          background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
          z-index: 50;
          background-size: 100% 2px, 3px 100%;
          pointer-events: none;
        }

        .glow {
          text-shadow: 0 0 5px rgba(74, 222, 128, 0.5);
        }
        
        .glow-red {
          text-shadow: 0 0 5px rgba(239, 68, 68, 0.5);
        }
        
        .glow-amber {
          text-shadow: 0 0 5px rgba(245, 158, 11, 0.5);
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .cursor-blink {
          animation: blink 1s step-end infinite;
        }
        
        /* Custom scrollbar for terminal vibe */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #050505;
          border-left: 1px solid #1a3320;
        }
        ::-webkit-scrollbar-thumb {
          background: #1a3320;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #4ade80;
        }
      `}</style>

      <div className="absolute inset-0 crt" />

      {/* Sidebar */}
      <aside className="w-64 border-r border-[#1a3320] bg-[#000000] flex flex-col relative z-20">
        <div className="h-20 flex items-center px-6 border-b border-[#1a3320] relative">
          <TerminalIcon className="w-6 h-6 text-[#4ade80] mr-3" />
          <span className="font-bold text-xl tracking-tight text-[#4ade80] glow">AGENT_GUARD</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          <p className="px-3 text-xs font-bold text-[#2d6640] mb-2">├── [CORE_MODULES]</p>
          <Button variant="ghost" className="w-full justify-start bg-[#1a3320]/50 text-[#4ade80] hover:bg-[#1a3320] hover:text-[#4ade80] rounded-none border border-[#4ade80]/30 glow">
            <span className="mr-3 opacity-50">&gt;</span> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start text-[#2d6640] hover:text-[#4ade80] hover:bg-[#1a3320]/30 rounded-none">
            <span className="mr-3 opacity-50">  </span> Traffic Logs
          </Button>
          <Button variant="ghost" className="w-full justify-start text-[#2d6640] hover:text-[#4ade80] hover:bg-[#1a3320]/30 rounded-none">
            <span className="mr-3 opacity-50">  </span> Policies & Rules
          </Button>
          
          <p className="px-3 text-xs font-bold text-[#2d6640] mt-8 mb-2">├── [DEV_TOOLS]</p>
          <Button variant="ghost" className="w-full justify-start text-[#2d6640] hover:text-[#4ade80] hover:bg-[#1a3320]/30 rounded-none">
            <span className="mr-3 opacity-50">  </span> API Keys
          </Button>
          <Button variant="ghost" className="w-full justify-start text-[#2d6640] hover:text-[#4ade80] hover:bg-[#1a3320]/30 rounded-none">
            <span className="mr-3 opacity-50">  </span> Documentation
          </Button>
        </div>
        
        <div className="p-4 border-t border-[#1a3320]">
          <p className="px-3 text-xs font-bold text-[#2d6640] mb-2">└── [SYSTEM]</p>
          <Button variant="ghost" className="w-full justify-start text-[#2d6640] hover:text-[#4ade80] hover:bg-[#1a3320]/30 rounded-none">
            <span className="mr-3 opacity-50">  </span> Workspace Settings
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative z-10 bg-[#000000]">
        
        {/* Top bar */}
        <header className="h-20 border-b border-[#1a3320] flex items-center justify-between px-8">
          <div className="flex items-center gap-5">
            <div className="flex flex-col">
              <span className="text-xs text-[#2d6640] mb-1">ENV_VAR:</span>
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 text-xs border border-[#4ade80]/50 text-[#4ade80] bg-[#1a3320]/30 glow">production-core</span>
                <div className="flex items-center gap-2 text-xs font-bold text-[#4ade80] bg-[#1a3320]/30 px-2 py-0.5 border border-[#4ade80]/20 glow">
                  <div className="w-1.5 h-1.5 bg-[#4ade80] cursor-blink" />
                  LIVE MONITORING
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group flex items-center">
              <span className="text-[#4ade80] mr-2">~/$</span>
              <div className="relative">
                <Input placeholder="grep 'event_id|ip|rule'..." className="w-72 h-8 bg-transparent border-b border-[#1a3320] border-t-0 border-x-0 rounded-none focus:border-[#4ade80] focus:ring-0 transition-none font-mono text-sm placeholder:text-[#2d6640] px-0 text-[#4ade80]" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-[#4ade80] cursor-blink" />
              </div>
            </div>
            <div className="flex items-center gap-4 border-l border-[#1a3320] pl-6">
              <div className="relative cursor-pointer text-[#2d6640] hover:text-[#4ade80]">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 text-xs text-[#4ade80] font-bold">*</span>
              </div>
              <div className="flex items-center gap-2 text-xs border border-[#1a3320] px-2 py-1 text-[#2d6640] hover:border-[#4ade80] hover:text-[#4ade80] cursor-pointer">
                <User className="w-3.5 h-3.5" />
                <span>usr_01</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-3xl font-bold mb-2 text-[#4ade80] glow">&gt; Command Center<span className="cursor-blink">_</span></h1>
              <p className="text-[#2d6640] text-sm">
                SYSTEM.MSG: Real-time threat analysis for the last 24 hours loaded.
              </p>
            </div>
            <div className="flex gap-4">
              <Button className="bg-transparent border border-red-500 text-red-500 hover:bg-red-500/20 hover:text-red-400 rounded-none h-9 px-4 text-xs font-bold glow-red">
                [ Run Demo Attack ]
              </Button>
              <Button className="bg-[#4ade80]/10 border border-[#4ade80] text-[#4ade80] hover:bg-[#4ade80]/20 rounded-none h-9 px-4 text-xs font-bold glow">
                [ Run Safe Action ]
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-5 gap-4 mb-10">
            <div className="border border-[#1a3320] bg-[#050505] p-4 flex flex-col justify-between h-24">
              <p className="text-xs text-[#2d6640]">Total Requests</p>
              <h3 className="text-2xl font-bold glow">14,209</h3>
            </div>
            <div className="border border-[#1a3320] bg-[#050505] p-4 flex flex-col justify-between h-24">
              <p className="text-xs text-[#2d6640]">Permitted</p>
              <h3 className="text-2xl font-bold glow text-[#4ade80]">14,152</h3>
            </div>
            <div className="border border-red-900/50 bg-[#1a0505] p-4 flex flex-col justify-between h-24 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-1">
                <div className="w-1.5 h-1.5 bg-red-500 cursor-blink" />
              </div>
              <p className="text-xs text-red-500/70">Blocked</p>
              <h3 className="text-2xl font-bold text-red-500 glow-red">48</h3>
            </div>
            <div className="border border-amber-900/50 bg-[#1a1005] p-4 flex flex-col justify-between h-24">
              <p className="text-xs text-amber-500/70">Review Required</p>
              <h3 className="text-2xl font-bold text-amber-500 glow-amber">9</h3>
            </div>
            <div className="border border-orange-900/50 bg-[#1a0a05] p-4 flex flex-col justify-between h-24">
              <p className="text-xs text-orange-500/70">High Risk Hits</p>
              <h3 className="text-2xl font-bold text-orange-500 glow-amber">24</h3>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Timeline */}
            <div className="lg:col-span-2 border border-[#1a3320] bg-[#050505] flex flex-col">
              <div className="border-b border-[#1a3320] p-3 flex items-center justify-between bg-[#0a140c]">
                <h3 className="text-sm font-bold text-[#4ade80] glow">[ Live Traffic Stream ]</h3>
                <span className="text-xs text-[#2d6640] cursor-pointer hover:text-[#4ade80]">[ View Full Log ]</span>
              </div>
              <div className="p-4 flex-1">
                <div className="space-y-4">
                  {timeline.map((item, i) => (
                    <div key={i} className="flex flex-col text-sm border-l-2 border-[#1a3320] pl-3 hover:border-[#4ade80] transition-colors py-1 group cursor-default">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[#2d6640] w-28 shrink-0">{item.time}</span>
                        <span className="text-white w-24 shrink-0 font-bold">{item.action}</span>
                        
                        <span className={`px-2 py-0.5 text-xs font-bold ${
                          item.status === 'allow' ? 'bg-[#1a3320]/50 text-[#4ade80]' :
                          item.status === 'block' ? 'bg-red-900/30 text-red-500' :
                          'bg-amber-900/30 text-amber-500'
                        }`}>
                          STATUS:{item.status.toUpperCase()}
                        </span>
                        
                        <span className={`px-2 py-0.5 text-xs ${
                          item.risk === 'HIGH' ? 'text-orange-500 border border-orange-500/30' : 'text-[#2d6640] border border-[#1a3320]'
                        }`}>
                          RISK:{item.risk}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-transparent w-28 shrink-0 group-hover:text-[#2d6640] transition-colors">├─</span>
                        <span className="text-[#2d6640] w-24 shrink-0">IP:{item.ip}</span>
                        <span className="text-[#2d6640] w-24 shrink-0">ID:{item.id}</span>
                        <span className="text-[#4ade80]/70 truncate">MSG: "{item.reason}"</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Threat Sparkline Mock */}
              <div className="border border-[#1a3320] bg-[#050505]">
                <div className="border-b border-[#1a3320] p-3 bg-[#0a140c]">
                  <h3 className="text-sm font-bold text-[#4ade80] glow">[ Threat Velocity (1H) ]</h3>
                </div>
                <div className="p-4">
                  <div className="h-16 flex items-end gap-1 mb-2">
                    {[2, 4, 3, 8, 5, 2, 1, 4, 12, 15, 8, 4, 2, 1].map((h, i) => {
                      const percentage = Math.min(h * 6, 100);
                      const isHigh = h > 10;
                      return (
                        <div key={i} className="flex-1 flex flex-col justify-end h-full">
                          <div 
                            className={`w-full ${isHigh ? 'bg-red-500' : 'bg-[#4ade80]/40'} hover:bg-[#4ade80] transition-colors`} 
                            style={{ height: `${percentage}%` }}
                          />
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex justify-between text-xs text-[#2d6640]">
                    <span>[T-60m]</span>
                    <span>[NOW]</span>
                  </div>
                </div>
              </div>

              {/* Authentication */}
              <div className="border border-[#1a3320] bg-[#050505]">
                <div className="border-b border-[#1a3320] p-3 bg-[#0a140c]">
                  <h3 className="text-sm font-bold text-[#4ade80] glow">[ Authentication ]</h3>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#2d6640] mb-2">Environment Key</p>
                  <div className="flex items-center gap-0 border border-[#1a3320] bg-black">
                    <div className="px-3 h-8 flex items-center justify-center border-r border-[#1a3320] text-[#2d6640]">
                      $
                    </div>
                    <input 
                      type="password" 
                      value="ag_live_x8f9a2b4c6d8e0f1" 
                      readOnly 
                      className="bg-transparent h-8 flex-1 px-3 text-sm font-mono text-[#4ade80] outline-none w-full"
                    />
                    <button className="h-8 px-3 text-[#2d6640] hover:text-[#4ade80] hover:bg-[#1a3320]/50 border-l border-[#1a3320]">
                      [COPY]
                    </button>
                  </div>
                </div>
              </div>

              {/* Compute Quota */}
              <div className="border border-[#1a3320] bg-[#050505]">
                <div className="border-b border-[#1a3320] p-3 bg-[#0a140c] flex justify-between">
                  <h3 className="text-sm font-bold text-[#4ade80] glow">[ Compute Quota ]</h3>
                  <span className="text-sm text-[#4ade80]">15%</span>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs text-[#2d6640]">Requests (Current Month)</span>
                    <span className="text-xs font-bold">14.2k <span className="text-[#2d6640] font-normal">/ 100k</span></span>
                  </div>
                  <div className="h-2 w-full border border-[#1a3320] bg-black p-0.5">
                    <div className="h-full bg-[#4ade80] glow" style={{ width: '14.2%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
