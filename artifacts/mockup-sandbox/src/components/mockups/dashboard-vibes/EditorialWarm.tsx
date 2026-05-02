import React from "react";
import { 
  Shield, LayoutDashboard, Activity, BookOpen, Key, FileCode, Settings, 
  Search, Bell, User, CheckCircle2, XCircle, AlertTriangle, Copy, 
  PlaySquare, ShieldCheck, Zap, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export function EditorialWarm() {
  const timeline = [
    { time: "10:42:15 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d", ip: "192.168.1.42" },
    { time: "10:38:02 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a", ip: "10.0.0.5" },
    { time: "10:15:44 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p", ip: "172.16.0.9" },
    { time: "09:55:12 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r", ip: "10.0.0.5" },
    { time: "09:12:05 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t", ip: "192.168.1.88" },
  ];

  return (
    <div className="flex h-screen bg-[#f4f1eb] text-[#28231d] overflow-hidden selection:bg-[#c84b31]/20 selection:text-[#c84b31]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..900&family=Inter:wght@400..600&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
        .font-serif {
          font-family: 'Fraunces', serif;
        }
        .font-mono {
          font-family: 'Space Mono', monospace;
        }
        
        /* Thin elegant scrollbar */
        ::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #dfdad2;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #c4beb5;
        }
      `}</style>

      {/* Sidebar */}
      <aside className="w-64 border-r border-[#dfdad2] bg-[#ebe7df] flex flex-col relative z-20">
        <div className="h-20 flex items-center px-8 border-b border-[#dfdad2]">
          <Shield className="w-6 h-6 text-[#28231d] mr-3" strokeWidth={1.5} />
          <span className="font-serif font-semibold text-xl tracking-tight text-[#28231d]">AgentGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-8 px-6 space-y-2">
          <p className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.2em] mb-4 ml-2">Core</p>
          <div className="flex items-center px-2 py-2 bg-[#dfdad2]/50 text-[#28231d] font-medium rounded-sm border border-[#dfdad2]">
            <LayoutDashboard className="mr-3 h-4 w-4 text-[#28231d]" strokeWidth={1.5} /> 
            <span className="text-sm">Dashboard</span>
          </div>
          <div className="flex items-center px-2 py-2 text-[#5c5346] hover:text-[#28231d] hover:bg-[#dfdad2]/30 cursor-pointer rounded-sm transition-colors">
            <Activity className="mr-3 h-4 w-4" strokeWidth={1.5} /> 
            <span className="text-sm">Traffic Logs</span>
          </div>
          <div className="flex items-center px-2 py-2 text-[#5c5346] hover:text-[#28231d] hover:bg-[#dfdad2]/30 cursor-pointer rounded-sm transition-colors">
            <ShieldCheck className="mr-3 h-4 w-4" strokeWidth={1.5} /> 
            <span className="text-sm">Policies & Rules</span>
          </div>
          
          <div className="pt-8">
            <p className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.2em] mb-4 ml-2">Developers</p>
            <div className="flex items-center px-2 py-2 text-[#5c5346] hover:text-[#28231d] hover:bg-[#dfdad2]/30 cursor-pointer rounded-sm transition-colors">
              <Key className="mr-3 h-4 w-4" strokeWidth={1.5} /> 
              <span className="text-sm">API Keys</span>
            </div>
            <div className="flex items-center px-2 py-2 text-[#5c5346] hover:text-[#28231d] hover:bg-[#dfdad2]/30 cursor-pointer rounded-sm transition-colors">
              <FileCode className="mr-3 h-4 w-4" strokeWidth={1.5} /> 
              <span className="text-sm">Documentation</span>
            </div>
          </div>
        </div>
        
        <div className="p-6 border-t border-[#dfdad2]">
          <div className="flex items-center px-2 py-2 text-[#5c5346] hover:text-[#28231d] hover:bg-[#dfdad2]/30 cursor-pointer rounded-sm transition-colors">
            <Settings className="mr-3 h-4 w-4" strokeWidth={1.5} /> 
            <span className="text-sm">Workspace Settings</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#f4f1eb]">
        {/* Top bar */}
        <header className="h-20 border-b border-[#dfdad2] flex items-center justify-between px-10 bg-[#f4f1eb]/90 backdrop-blur-sm z-10 sticky top-0">
          <div className="flex flex-col">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.15em]">Environment</span>
              <span className="font-mono text-xs px-2 py-0.5 bg-[#ebe7df] text-[#28231d] border border-[#dfdad2] rounded-sm">production-core</span>
              <div className="flex items-center gap-2 text-[10px] font-bold text-[#386641] uppercase tracking-wider px-2 py-0.5 border border-[#386641]/20 bg-[#386641]/5 rounded-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-[#386641]" />
                Live Monitoring
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="relative group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8175]" strokeWidth={1.5} />
              <input 
                type="text"
                placeholder="Search event ID, IP, or rule..." 
                className="w-80 pl-9 h-9 bg-transparent border-b border-[#dfdad2] focus:border-[#28231d] outline-none transition-colors font-mono text-xs placeholder:text-[#8a8175] placeholder:font-sans" 
              />
            </div>
            <div className="flex items-center gap-5 border-l border-[#dfdad2] pl-8">
              <div className="relative cursor-pointer text-[#5c5346] hover:text-[#28231d] transition-colors">
                <Bell className="w-5 h-5" strokeWidth={1.5} />
                <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#c84b31] rounded-full border border-[#f4f1eb]" />
              </div>
              <div className="w-8 h-8 rounded-full bg-[#ebe7df] border border-[#dfdad2] flex items-center justify-center cursor-pointer hover:border-[#8a8175] transition-colors">
                <User className="w-4 h-4 text-[#5c5346]" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-10">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h1 className="text-4xl font-serif text-[#28231d] mb-3 tracking-tight">Command Center</h1>
                <p className="text-[#5c5346] text-sm">
                  Real-time threat analysis for the last 24 hours.
                </p>
              </div>
              <div className="flex gap-4">
                <button className="h-9 px-5 bg-transparent text-[#c84b31] border border-[#c84b31]/30 hover:bg-[#c84b31]/5 transition-colors text-xs font-semibold tracking-wide flex items-center rounded-sm">
                  Run Demo Attack
                </button>
                <button className="h-9 px-5 bg-[#28231d] text-[#f4f1eb] hover:bg-[#1a1614] transition-colors text-xs font-semibold tracking-wide flex items-center rounded-sm">
                  Run Safe Action
                </button>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-5 gap-px bg-[#dfdad2] border border-[#dfdad2] mb-12 rounded-sm overflow-hidden">
              <div className="bg-[#f4f1eb] p-6 hover:bg-[#f9f8f6] transition-colors">
                <p className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.15em] mb-4">Total Requests</p>
                <h3 className="font-serif text-3xl text-[#28231d]">14,209</h3>
              </div>
              <div className="bg-[#f4f1eb] p-6 hover:bg-[#f9f8f6] transition-colors">
                <p className="text-[10px] font-bold text-[#386641] uppercase tracking-[0.15em] mb-4">Permitted</p>
                <h3 className="font-serif text-3xl text-[#28231d]">14,152</h3>
              </div>
              <div className="bg-[#f4f1eb] p-6 hover:bg-[#fdf9f8] transition-colors">
                <p className="text-[10px] font-bold text-[#c84b31] uppercase tracking-[0.15em] mb-4">Blocked</p>
                <h3 className="font-serif text-3xl text-[#c84b31]">48</h3>
              </div>
              <div className="bg-[#f4f1eb] p-6 hover:bg-[#fcfaf7] transition-colors">
                <p className="text-[10px] font-bold text-[#d97736] uppercase tracking-[0.15em] mb-4">Review Required</p>
                <h3 className="font-serif text-3xl text-[#28231d]">9</h3>
              </div>
              <div className="bg-[#f4f1eb] p-6 hover:bg-[#fcfaf7] transition-colors">
                <p className="text-[10px] font-bold text-[#d97736] uppercase tracking-[0.15em] mb-4">High Risk Hits</p>
                <h3 className="font-serif text-3xl text-[#28231d]">24</h3>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-12">
              {/* Timeline */}
              <div className="lg:col-span-2">
                <div className="flex items-center justify-between mb-6 pb-2 border-b-2 border-[#28231d]">
                  <h2 className="font-serif text-xl text-[#28231d]">Live Traffic Stream</h2>
                  <span className="text-[10px] font-bold text-[#28231d] uppercase tracking-[0.15em] cursor-pointer hover:text-[#5c5346] transition-colors">View Full Log &rarr;</span>
                </div>
                
                <div className="flex flex-col gap-px bg-[#dfdad2] border border-[#dfdad2] rounded-sm overflow-hidden">
                  {timeline.map((item, i) => (
                    <div key={i} className="bg-[#f4f1eb] p-5 flex items-center gap-6 hover:bg-[#f9f8f6] transition-colors">
                      <div className="w-20 shrink-0">
                        <span className="font-mono text-xs text-[#8a8175]">{item.time}</span>
                      </div>
                      
                      <div className="w-32 shrink-0">
                        <span className="font-mono text-[11px] bg-[#ebe7df] px-2 py-1 rounded-sm text-[#28231d]">{item.action}</span>
                      </div>
                      
                      <div className="w-20 shrink-0 flex items-center gap-2">
                        {item.status === 'allow' && <div className="w-1.5 h-1.5 rounded-full bg-[#386641]" />}
                        {item.status === 'block' && <div className="w-1.5 h-1.5 rounded-full bg-[#c84b31]" />}
                        {item.status === 'review' && <div className="w-1.5 h-1.5 rounded-full bg-[#d97736]" />}
                        <span className={`text-[10px] font-bold uppercase tracking-[0.15em] ${
                          item.status === 'allow' ? 'text-[#386641]' :
                          item.status === 'block' ? 'text-[#c84b31]' :
                          'text-[#d97736]'
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      <div className="w-24 shrink-0">
                        <span className={`text-[10px] font-bold uppercase tracking-[0.15em] ${
                          item.risk === 'HIGH' ? 'text-[#c84b31]' : 'text-[#8a8175]'
                        }`}>
                          {item.risk} RISK
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#5c5346] truncate font-serif">{item.reason}</p>
                      </div>
                      
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-mono text-[10px] text-[#8a8175]">{item.ip}</span>
                        <span className="font-mono text-[10px] text-[#5c5346]">{item.id}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-10">
                {/* Threat Sparkline Mock */}
                <div>
                  <h3 className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.15em] mb-4 pb-2 border-b border-[#dfdad2]">Threat Velocity (1H)</h3>
                  <div className="h-24 flex items-end gap-1 mb-2">
                    {[2, 4, 3, 8, 5, 2, 1, 4, 12, 15, 8, 4, 2, 1].map((h, i) => (
                      <div 
                        key={i} 
                        className={`flex-1 transition-colors ${h > 10 ? 'bg-[#c84b31]' : 'bg-[#dfdad2] hover:bg-[#c4beb5]'}`} 
                        style={{ height: `${Math.min(h * 6, 100)}%` }} 
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-[#8a8175]">
                    <span>T-60m</span>
                    <span>Now</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.15em] mb-4 pb-2 border-b border-[#dfdad2]">Authentication</h3>
                  <p className="text-sm text-[#28231d] mb-3 font-serif">Environment Key</p>
                  <div className="flex items-center bg-[#f4f1eb] border border-[#dfdad2] rounded-sm focus-within:border-[#28231d] transition-colors overflow-hidden">
                    <div className="px-3 h-10 flex items-center justify-center bg-[#ebe7df] border-r border-[#dfdad2]">
                      <Key className="w-4 h-4 text-[#5c5346]" strokeWidth={1.5} />
                    </div>
                    <input 
                      type="text" 
                      value="ag_live_x8f9a2b4c6d8e0f1" 
                      readOnly 
                      className="bg-transparent h-10 flex-1 px-3 text-xs font-mono text-[#5c5346] outline-none"
                    />
                    <button className="h-10 px-4 text-[#5c5346] hover:bg-[#ebe7df] hover:text-[#28231d] transition-colors border-l border-[#dfdad2]">
                      <Copy className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#dfdad2]">
                    <h3 className="text-[10px] font-bold text-[#8a8175] uppercase tracking-[0.15em]">Compute Quota</h3>
                    <span className="font-mono text-xs text-[#28231d]">15%</span>
                  </div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm text-[#5c5346] font-serif">Requests (Current Month)</span>
                    <span className="font-mono text-xs text-[#28231d]">14.2k <span className="text-[#8a8175]">/ 100k</span></span>
                  </div>
                  <div className="h-1.5 w-full bg-[#dfdad2] rounded-sm overflow-hidden">
                    <div className="h-full bg-[#28231d] w-[15%]" />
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
