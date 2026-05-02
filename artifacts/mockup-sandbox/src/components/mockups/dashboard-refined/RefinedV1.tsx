import { 
  Shield, LayoutDashboard, Activity, BookOpen, Key, FileCode, Settings, 
  Search, Bell, User, CheckCircle2, XCircle, AlertTriangle, Copy, 
  PlaySquare, ShieldCheck, Zap, ShieldAlert, ChevronRight, ChevronDown, Plus, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";

export function RefinedV1() {
  const timeline = [
    { time: "10:42:15 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d", ip: "192.168.1.42" },
    { time: "10:38:02 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a", ip: "10.0.0.5" },
    { time: "10:15:44 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p", ip: "172.16.0.9" },
    { time: "09:55:12 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r", ip: "10.0.0.5" },
    { time: "09:12:05 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t", ip: "192.168.1.88" },
  ];

  return (
    <div className="flex h-screen bg-[#09090b] text-slate-300 font-sans overflow-hidden selection:bg-slate-800 selection:text-slate-100">
      <style>{`
        @keyframes subtle-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-subtle-pulse { animation: subtle-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        
        /* Custom scrollbar for a tighter feel */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
      `}</style>

      {/* Sidebar - Compact, dense, low contrast until active */}
      <aside className="w-[240px] border-r border-slate-800/60 bg-[#09090b] flex flex-col relative z-20 shrink-0">
        <div className="h-14 flex items-center px-5 border-b border-slate-800/60">
          <Shield className="w-5 h-5 text-slate-100 mr-2.5 stroke-[1.5]" />
          <span className="font-semibold text-sm tracking-tight text-slate-100">AgentGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <div className="px-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2 mt-2">Core</div>
          <Button variant="ghost" className="w-full justify-start h-8 px-2 text-xs font-medium bg-slate-800/50 text-slate-100 hover:bg-slate-800 hover:text-slate-100">
            <LayoutDashboard className="mr-2.5 h-3.5 w-3.5 text-slate-400" /> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start h-8 px-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/30">
            <Activity className="mr-2.5 h-3.5 w-3.5" /> Traffic Logs
          </Button>
          <Button variant="ghost" className="w-full justify-start h-8 px-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/30">
            <ShieldCheck className="mr-2.5 h-3.5 w-3.5" /> Policies & Rules
          </Button>
          
          <div className="px-2 text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2 mt-6">Developers</div>
          <Button variant="ghost" className="w-full justify-start h-8 px-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/30">
            <Key className="mr-2.5 h-3.5 w-3.5" /> API Keys
          </Button>
          <Button variant="ghost" className="w-full justify-start h-8 px-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/30">
            <FileCode className="mr-2.5 h-3.5 w-3.5" /> Documentation
          </Button>
        </div>
        
        <div className="p-3 border-t border-slate-800/60">
          <Button variant="ghost" className="w-full justify-start h-8 px-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/30">
            <Settings className="mr-2.5 h-3.5 w-3.5" /> Workspace Settings
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#09090b]">
        {/* Top bar - Functional, thin, quiet */}
        <header className="h-14 border-b border-slate-800/60 flex items-center justify-between px-6 bg-[#09090b] shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Env</span>
              <Badge variant="outline" className="px-2 py-0.5 h-6 font-mono text-[11px] border-slate-700 bg-slate-800/30 text-slate-200 font-normal rounded">
                production-core
              </Badge>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 ml-2">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-subtle-pulse" />
                Monitoring Active
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <Input 
                placeholder="Search events, IPs..." 
                className="w-64 pl-8 h-7 bg-slate-900 border-slate-800 focus:border-slate-600 focus:ring-0 transition-none font-mono text-[11px] text-slate-300 placeholder:text-slate-600 rounded-md" 
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                <kbd className="hidden sm:inline-flex h-4 items-center gap-1 rounded border border-slate-800 bg-slate-900 px-1 font-mono text-[9px] font-medium text-slate-500">⌘K</kbd>
              </div>
            </div>
            <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
              <button className="text-slate-400 hover:text-slate-200 relative transition-colors">
                <Bell className="w-4 h-4 stroke-[1.5]" />
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-slate-200 rounded-full" />
              </button>
              <div className="w-6 h-6 rounded bg-slate-800 border border-slate-700 flex items-center justify-center cursor-pointer hover:border-slate-500 transition-colors text-slate-300 text-[10px] font-medium">
                JS
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content - Scrollable area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Header Area */}
            <div className="flex justify-between items-end pb-2">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-100">Command Center</h1>
                <p className="text-xs text-slate-400 mt-1 font-medium">
                  Real-time threat analysis • Last 24 hours
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="h-8 px-3 text-xs font-medium border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-slate-100 rounded-md shadow-none">
                  <PlaySquare className="mr-1.5 h-3.5 w-3.5 text-slate-400" /> Run Demo Attack
                </Button>
                <Button className="h-8 px-3 text-xs font-medium bg-slate-100 text-slate-900 hover:bg-white rounded-md shadow-none">
                  <ShieldCheck className="mr-1.5 h-3.5 w-3.5" /> Run Safe Action
                </Button>
              </div>
            </div>

            {/* Tight Unified KPI Strip */}
            <div className="flex w-full border border-slate-800/60 rounded-lg bg-[#09090b] overflow-hidden divide-x divide-slate-800/60 shadow-sm">
              <div className="flex-1 p-4 hover:bg-slate-800/20 transition-colors">
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Total Requests</div>
                <div className="text-2xl font-mono text-slate-100 tracking-tight">14,209</div>
              </div>
              <div className="flex-1 p-4 hover:bg-slate-800/20 transition-colors">
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5">Permitted</div>
                <div className="text-2xl font-mono text-slate-300 tracking-tight">14,152</div>
              </div>
              <div className="flex-1 p-4 bg-red-500/[0.02] hover:bg-red-500/[0.04] transition-colors relative">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-red-500/30" />
                <div className="text-[10px] font-semibold text-red-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                  Blocked <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-subtle-pulse" />
                </div>
                <div className="text-2xl font-mono text-red-50 tracking-tight">48</div>
              </div>
              <div className="flex-1 p-4 bg-amber-500/[0.02] hover:bg-amber-500/[0.04] transition-colors relative">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-amber-500/30" />
                <div className="text-[10px] font-semibold text-amber-400/80 uppercase tracking-widest mb-1.5">Review Required</div>
                <div className="text-2xl font-mono text-amber-50 tracking-tight">9</div>
              </div>
              <div className="flex-1 p-4 bg-red-500/[0.02] hover:bg-red-500/[0.04] transition-colors relative">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-red-500/30" />
                <div className="text-[10px] font-semibold text-red-400 uppercase tracking-widest mb-1.5">High Risk Hits</div>
                <div className="text-2xl font-mono text-red-50 tracking-tight">24</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_320px] gap-6">
              
              {/* Traffic Stream - Primary operator view */}
              <div className="flex flex-col border border-slate-800/60 rounded-lg bg-[#09090b] shadow-sm overflow-hidden h-[500px]">
                <div className="h-10 px-4 flex items-center justify-between border-b border-slate-800/60 bg-slate-900/30 shrink-0">
                  <div className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs font-semibold text-slate-200">Live Traffic Stream</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-red-500 rounded-sm" /> BLOCKED</span>
                    <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-amber-500 rounded-sm" /> REVIEW</span>
                    <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-slate-600 rounded-sm" /> ALLOWED</span>
                  </div>
                </div>
                
                {/* Table Header */}
                <div className="grid grid-cols-[80px_100px_60px_1fr_120px] gap-4 px-4 py-2 border-b border-slate-800/60 bg-slate-900/50 text-[10px] font-semibold text-slate-500 uppercase tracking-wider shrink-0">
                  <div>Time</div>
                  <div>IP</div>
                  <div>Status</div>
                  <div>Action & Reason</div>
                  <div className="text-right">Event ID</div>
                </div>

                {/* Table Body */}
                <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
                  {timeline.map((item, i) => (
                    <div key={i} className="grid grid-cols-[80px_100px_60px_1fr_120px] gap-4 px-4 py-2.5 items-center hover:bg-slate-800/20 group transition-colors text-xs font-mono">
                      
                      <div className="text-slate-500 text-[11px] group-hover:text-slate-400 transition-colors">{item.time.split(' ')[0]}</div>
                      
                      <div className="text-slate-400 text-[11px] group-hover:text-slate-300 transition-colors">{item.ip}</div>
                      
                      <div>
                        {item.status === 'block' && <Badge variant="outline" className="h-5 px-1.5 rounded-sm border-red-500/30 bg-red-500/10 text-red-400 text-[9px] font-bold tracking-widest uppercase">BLOCK</Badge>}
                        {item.status === 'review' && <Badge variant="outline" className="h-5 px-1.5 rounded-sm border-amber-500/30 bg-amber-500/10 text-amber-400 text-[9px] font-bold tracking-widest uppercase">REVIEW</Badge>}
                        {item.status === 'allow' && <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest pl-1">ALLOW</span>}
                      </div>
                      
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-200 font-medium truncate">{item.action}</span>
                          {item.risk === 'HIGH' && (
                            <span className="text-[9px] px-1 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded uppercase tracking-wider font-sans font-bold leading-none">
                              High Risk
                            </span>
                          )}
                        </div>
                        <span className="text-slate-500 font-sans text-[11px] truncate mt-0.5 group-hover:text-slate-400 transition-colors">
                          {item.reason}
                        </span>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-slate-500 text-[10px] group-hover:text-slate-400 transition-colors cursor-pointer hover:underline">{item.id}</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* Padding rows for empty space to make it look like a full console */}
                  {Array.from({length: 5}).map((_, i) => (
                    <div key={`empty-${i}`} className="grid grid-cols-[80px_100px_60px_1fr_120px] gap-4 px-4 py-3 items-center opacity-30">
                      <div className="text-slate-800 text-[11px] font-mono">--:--:--</div>
                      <div className="text-slate-800 text-[11px] font-mono">---.---.-.-</div>
                      <div></div>
                      <div className="h-3 w-32 bg-slate-800/50 rounded"></div>
                      <div className="h-3 w-16 bg-slate-800/50 rounded ml-auto"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instrumentation Column - Dense, structured */}
              <div className="flex flex-col gap-0 border border-slate-800/60 rounded-lg bg-[#09090b] shadow-sm overflow-hidden h-[500px]">
                <div className="h-10 px-4 flex items-center border-b border-slate-800/60 bg-slate-900/30 shrink-0">
                  <Settings className="w-3.5 h-3.5 text-slate-400 mr-2" />
                  <span className="text-xs font-semibold text-slate-200">System Instrumentation</span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
                  {/* Threat Velocity Sparkline */}
                  <div className="p-4">
                    <div className="flex justify-between items-end mb-3">
                      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Threat Velocity (1H)</div>
                      <div className="text-xs font-mono text-slate-300">2.4 req/s</div>
                    </div>
                    <div className="h-12 flex items-end gap-[2px] mb-1.5">
                      {[2, 4, 3, 8, 5, 2, 1, 4, 12, 15, 8, 4, 2, 1, 3, 2, 1, 1, 4, 6, 8, 3, 2, 1].map((h, i) => (
                        <div 
                          key={i} 
                          className={`flex-1 rounded-[1px] transition-colors ${h > 10 ? 'bg-red-500/80' : h > 5 ? 'bg-slate-500/80' : 'bg-slate-700/50'}`} 
                          style={{ height: `${Math.min(h * 6, 100)}%` }} 
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-slate-600">
                      <span>-60m</span>
                      <span>Now</span>
                    </div>
                  </div>

                  {/* Authentication */}
                  <div className="p-4">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3">Active Environment Key</div>
                    <div className="flex items-center gap-0 bg-slate-900/50 rounded border border-slate-800 focus-within:border-slate-600 transition-colors">
                      <div className="pl-2.5 pr-2 py-1.5 text-slate-500">
                        <Key className="w-3 h-3" />
                      </div>
                      <input 
                        type="password" 
                        value="ag_live_x8f9a2b4c6d8e0f1" 
                        readOnly 
                        className="bg-transparent h-7 flex-1 px-1 text-[11px] font-mono text-slate-300 outline-none w-full"
                      />
                      <button className="h-7 px-2.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-r transition-colors">
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Compute Quota */}
                  <div className="p-4">
                    <div className="flex justify-between items-end mb-2">
                      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Compute Quota</div>
                      <div className="text-[10px] font-mono text-slate-400">14.2%</div>
                    </div>
                    <Progress value={14.2} className="h-1.5 bg-slate-800 rounded-sm mb-1.5" indicatorColor="bg-slate-300" />
                    <div className="text-[10px] font-mono text-slate-500 text-right">
                      <span className="text-slate-300 font-medium">14,209</span> / 100,000 req
                    </div>
                  </div>
                  
                  {/* Status Indicator */}
                  <div className="p-4 flex items-center justify-between">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">System Status</div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="text-[10px] font-mono text-slate-300">OPERATIONAL</span>
                    </div>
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
