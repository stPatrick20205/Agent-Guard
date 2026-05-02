import React from "react";
import { 
  Shield, LayoutDashboard, Activity, BookOpen, Key, FileCode, Settings, 
  Search, Bell, User, CheckCircle2, XCircle, AlertTriangle, Copy, 
  PlaySquare, ShieldCheck, Zap, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export function LightOps() {
  const timeline = [
    { time: "10:42:15 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d", ip: "192.168.1.42" },
    { time: "10:38:02 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a", ip: "10.0.0.5" },
    { time: "10:15:44 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p", ip: "172.16.0.9" },
    { time: "09:55:12 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r", ip: "10.0.0.5" },
    { time: "09:12:05 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t", ip: "192.168.1.88" },
  ];

  return (
    <div className="flex h-screen bg-[#fcfcfc] text-[#111111] overflow-hidden selection:bg-[#111111] selection:text-white" style={{ fontFamily: "'Geist', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&display=swap');
        
        .font-mono {
          font-family: 'Geist Mono', monospace !important;
        }

        /* Restrained, elegant hairline borders */
        .hairline-border {
          border: 1px solid #eaeaea;
        }
        
        .hairline-border-b {
          border-bottom: 1px solid #eaeaea;
        }

        .hairline-border-r {
          border-right: 1px solid #eaeaea;
        }

        .hairline-border-t {
          border-top: 1px solid #eaeaea;
        }

        .hairline-border-l {
          border-left: 1px solid #eaeaea;
        }

        .shadow-restrained {
          box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.03), 0 4px 16px -4px rgba(0, 0, 0, 0.02);
        }

        /* Subtle pulsating dot for live monitoring without glows */
        @keyframes subtle-pulse {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-subtle-pulse { animation: subtle-pulse 3s ease-in-out infinite; }
      `}</style>

      {/* Sidebar */}
      <aside className="w-64 hairline-border-r bg-white flex flex-col relative z-20">
        <div className="h-16 flex items-center px-6 hairline-border-b relative">
          <Shield className="w-5 h-5 text-[#111111] mr-3" strokeWidth={2.5} />
          <span className="font-semibold text-[15px] tracking-tight text-[#111111]">AgentGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          <p className="px-3 text-[11px] font-medium text-[#888888] uppercase tracking-widest mb-3">Core</p>
          <Button variant="ghost" className="w-full justify-start bg-[#f4f4f5] text-[#111111] hover:bg-[#f4f4f5] font-medium h-9 px-3">
            <LayoutDashboard className="mr-3 h-4 w-4 text-[#111111]" strokeWidth={2} /> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start text-[#666666] hover:text-[#111111] hover:bg-[#fcfcfc] font-normal h-9 px-3">
            <Activity className="mr-3 h-4 w-4" strokeWidth={2} /> Traffic Logs
          </Button>
          <Button variant="ghost" className="w-full justify-start text-[#666666] hover:text-[#111111] hover:bg-[#fcfcfc] font-normal h-9 px-3">
            <ShieldCheck className="mr-3 h-4 w-4" strokeWidth={2} /> Policies & Rules
          </Button>
          
          <p className="px-3 text-[11px] font-medium text-[#888888] uppercase tracking-widest mt-8 mb-3">Developers</p>
          <Button variant="ghost" className="w-full justify-start text-[#666666] hover:text-[#111111] hover:bg-[#fcfcfc] font-normal h-9 px-3">
            <Key className="mr-3 h-4 w-4" strokeWidth={2} /> API Keys
          </Button>
          <Button variant="ghost" className="w-full justify-start text-[#666666] hover:text-[#111111] hover:bg-[#fcfcfc] font-normal h-9 px-3">
            <FileCode className="mr-3 h-4 w-4" strokeWidth={2} /> Documentation
          </Button>
        </div>
        
        <div className="p-4 hairline-border-t bg-[#fcfcfc]/50">
          <Button variant="ghost" className="w-full justify-start text-[#666666] hover:text-[#111111] hover:bg-[#f4f4f5] font-normal h-9 px-3">
            <Settings className="mr-3 h-4 w-4" strokeWidth={2} /> Workspace Settings
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#fcfcfc]">
        {/* Top bar */}
        <header className="h-16 hairline-border-b flex items-center justify-between px-8 bg-white z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium text-[#888888] uppercase tracking-widest">Environment</span>
              <div className="h-4 w-[1px] bg-[#eaeaea]"></div>
              <Badge variant="outline" className="px-2 py-0.5 font-mono text-[11px] font-medium hairline-border bg-white text-[#111111] rounded-md">
                production-core
              </Badge>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#666666] ml-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#111111] animate-subtle-pulse" />
                LIVE MONITORING
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative group">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#888888] transition-colors" strokeWidth={2} />
              <Input 
                placeholder="Search event ID, IP, or rule..." 
                className="w-64 pl-8 h-8 bg-[#fcfcfc] border-[#eaeaea] focus:border-[#cccccc] focus:ring-0 transition-all font-mono text-[12px] shadow-none rounded-md text-[#111111] placeholder:text-[#a0a0a0]" 
              />
            </div>
            <div className="flex items-center gap-4 hairline-border-l pl-5">
              <button className="text-[#888888] hover:text-[#111111] transition-colors relative">
                <Bell className="w-4 h-4" strokeWidth={2} />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-[#e5484d] rounded-full" />
              </button>
              <div className="w-7 h-7 rounded-full bg-[#f4f4f5] hairline-border flex items-center justify-center cursor-pointer hover:border-[#cccccc] transition-colors">
                <User className="w-3.5 h-3.5 text-[#666666]" strokeWidth={2} />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-10 2xl:p-12">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h1 className="text-[28px] font-semibold mb-1.5 tracking-tight text-[#111111]">Command Center</h1>
                <p className="text-[#666666] text-sm font-normal flex items-center gap-2">
                  Real-time threat analysis for the last 24 hours
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="border-[#e5484d]/20 text-[#e5484d] hover:bg-[#e5484d]/5 hover:text-[#e5484d] font-medium h-9 px-4 rounded-md shadow-none transition-colors">
                  Run Demo Attack
                </Button>
                <Button className="bg-[#111111] hover:bg-[#333333] text-white font-medium h-9 px-4 rounded-md shadow-none transition-colors">
                  Run Safe Action
                </Button>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-5 gap-4 mb-10">
              <Card className="bg-white hairline-border shadow-restrained rounded-xl overflow-hidden">
                <CardContent className="p-5">
                  <p className="text-[11px] font-medium text-[#888888] uppercase tracking-widest mb-1">Total Requests</p>
                  <h3 className="text-2xl font-semibold text-[#111111] font-mono tracking-tight">14,209</h3>
                </CardContent>
              </Card>
              <Card className="bg-white hairline-border shadow-restrained rounded-xl overflow-hidden">
                <CardContent className="p-5">
                  <p className="text-[11px] font-medium text-[#888888] uppercase tracking-widest mb-1">Permitted</p>
                  <h3 className="text-2xl font-semibold text-[#111111] font-mono tracking-tight">14,152</h3>
                </CardContent>
              </Card>
              <Card className="bg-white border-[#e5484d]/30 shadow-sm rounded-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#e5484d]" />
                <CardContent className="p-5 pl-6">
                  <p className="text-[11px] font-semibold text-[#e5484d] uppercase tracking-widest mb-1">Blocked</p>
                  <h3 className="text-2xl font-semibold text-[#111111] font-mono tracking-tight">48</h3>
                </CardContent>
              </Card>
              <Card className="bg-white hairline-border shadow-restrained rounded-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#b47818]" />
                <CardContent className="p-5 pl-6">
                  <p className="text-[11px] font-semibold text-[#b47818] uppercase tracking-widest mb-1">Review Required</p>
                  <h3 className="text-2xl font-semibold text-[#111111] font-mono tracking-tight">9</h3>
                </CardContent>
              </Card>
              <Card className="bg-white border-[#e5484d]/30 shadow-sm rounded-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#e5484d]" />
                <CardContent className="p-5 pl-6">
                  <p className="text-[11px] font-semibold text-[#e5484d] uppercase tracking-widest mb-1">High Risk Hits</p>
                  <h3 className="text-2xl font-semibold text-[#111111] font-mono tracking-tight">24</h3>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Timeline */}
              <div className="lg:col-span-2 flex flex-col">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="text-[13px] font-semibold text-[#111111] uppercase tracking-widest">Live Traffic Stream</h3>
                  <button className="text-[12px] font-medium text-[#666666] hover:text-[#111111] transition-colors">View Full Log &rarr;</button>
                </div>
                <Card className="bg-white hairline-border shadow-restrained rounded-xl overflow-hidden flex-1">
                  <CardContent className="p-0">
                    <div className="divide-y divide-[#eaeaea]">
                      {timeline.map((item, i) => (
                        <div key={i} className="p-4 px-5 flex items-center gap-4 hover:bg-[#fcfcfc] transition-colors group cursor-pointer">
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{
                            backgroundColor: item.status === 'block' ? '#e5484d' : item.status === 'review' ? '#b47818' : '#e0e0e0'
                          }} />
                          
                          <div className="w-24 flex-shrink-0">
                            <span className="text-[12px] font-mono text-[#888888]">{item.time.split(' ')[0]}</span>
                          </div>

                          <div className="w-32 flex-shrink-0">
                            <span className="text-[13px] font-mono font-medium text-[#111111]">{item.action}</span>
                          </div>

                          <div className="w-24 flex-shrink-0 flex items-center gap-2">
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-4 rounded-sm border font-medium uppercase tracking-wider ${
                              item.status === 'allow' ? 'bg-[#fcfcfc] text-[#666666] border-[#eaeaea]' :
                              item.status === 'block' ? 'bg-[#e5484d]/5 text-[#e5484d] border-[#e5484d]/20' :
                              'bg-[#b47818]/5 text-[#b47818] border-[#b47818]/20'
                            }`}>
                              {item.status}
                            </Badge>
                          </div>

                          <div className="w-20 flex-shrink-0 flex items-center">
                            {item.risk === 'HIGH' ? (
                              <span className="text-[10px] font-semibold text-[#e5484d] uppercase tracking-wider">High Risk</span>
                            ) : (
                              <span className="text-[10px] font-medium text-[#888888] uppercase tracking-wider">Low Risk</span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0 pr-4">
                            <p className="text-[13px] text-[#666666] truncate">{item.reason}</p>
                          </div>

                          <div className="flex flex-col items-end gap-1 flex-shrink-0">
                            <span className="text-[11px] font-mono text-[#888888]">{item.ip}</span>
                            <span className="text-[10px] font-mono text-[#aaaaaa]">{item.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="text-[13px] font-semibold text-[#111111] uppercase tracking-widest invisible">Metrics</h3>
                </div>

                {/* Threat Sparkline */}
                <Card className="bg-white hairline-border shadow-restrained rounded-xl">
                  <CardHeader className="pb-4 pt-5 px-5">
                    <CardTitle className="text-[11px] font-medium text-[#888888] uppercase tracking-widest">Threat Velocity (1H)</CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <div className="h-12 flex items-end gap-[3px] mb-3">
                      {[2, 4, 3, 8, 5, 2, 1, 4, 12, 15, 8, 4, 2, 1].map((h, i) => {
                        const isHigh = h > 10;
                        return (
                          <div 
                            key={i} 
                            className={`flex-1 rounded-sm transition-all duration-300 ${isHigh ? 'bg-[#e5484d]' : 'bg-[#e0e0e0] hover:bg-[#cccccc]'}`} 
                            style={{ height: `${Math.min(h * 6, 100)}%` }} 
                          />
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-[#aaaaaa]">
                      <span>T-60m</span>
                      <span>Now</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Authentication */}
                <Card className="bg-white hairline-border shadow-restrained rounded-xl">
                  <CardHeader className="pb-3 pt-5 px-5">
                    <CardTitle className="text-[11px] font-medium text-[#888888] uppercase tracking-widest">Authentication</CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <p className="text-[13px] font-medium text-[#111111] mb-2">Environment Key</p>
                    <div className="flex items-center gap-0 bg-[#fcfcfc] rounded-md hairline-border overflow-hidden focus-within:border-[#cccccc] transition-colors">
                      <div className="px-3 bg-[#f4f4f5] hairline-border-r h-9 flex items-center justify-center">
                        <Key className="w-3.5 h-3.5 text-[#888888]" strokeWidth={2} />
                      </div>
                      <input 
                        type="password" 
                        value="ag_live_x8f9a2b4c6d8e0f1" 
                        readOnly 
                        className="bg-transparent h-9 flex-1 px-3 text-[13px] font-mono text-[#666666] outline-none w-full"
                      />
                      <Button variant="ghost" className="h-9 px-3 rounded-none text-[#888888] hover:text-[#111111] hover:bg-[#eaeaea]">
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Compute Quota */}
                <Card className="bg-white hairline-border shadow-restrained rounded-xl">
                  <CardHeader className="pb-2 pt-5 px-5">
                    <CardTitle className="text-[11px] font-medium text-[#888888] uppercase tracking-widest flex justify-between">
                      <span>Compute Quota</span>
                      <span className="text-[#111111] font-mono">15%</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <div className="flex justify-between items-end mb-2.5">
                      <span className="text-[13px] font-medium text-[#111111]">Requests (Current Month)</span>
                      <span className="text-[13px] font-mono font-medium text-[#111111]">14.2k <span className="text-[#888888] font-normal">/ 100k</span></span>
                    </div>
                    <Progress value={14.2} className="h-1.5 bg-[#f4f4f5] rounded-full overflow-hidden" indicatorColor="bg-[#111111]" />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
