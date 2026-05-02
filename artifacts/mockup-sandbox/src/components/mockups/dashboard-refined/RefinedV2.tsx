import { 
  Shield, LayoutDashboard, Activity, BookOpen, Key, FileCode, Settings, 
  Search, Bell, User, CheckCircle2, XCircle, AlertTriangle, Copy, 
  ShieldCheck, Zap, ShieldAlert, Crosshair, Server, Terminal,
  Cpu, Radar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export function RefinedV2() {
  const timeline = [
    { time: "10:42:15 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d", ip: "192.168.1.42" },
    { time: "10:38:02 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a", ip: "10.0.0.5" },
    { time: "10:15:44 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p", ip: "172.16.0.9" },
    { time: "09:55:12 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r", ip: "10.0.0.5" },
    { time: "09:12:05 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t", ip: "192.168.1.88" },
  ];

  return (
    <div className="flex h-screen bg-[#02040a] text-slate-300 font-sans overflow-hidden selection:bg-destructive/30 selection:text-destructive-foreground">
      <style>{`
        @keyframes radar-scan {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        .animate-radar {
          animation: radar-scan 4s linear infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>

      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/60 bg-[#030712] flex flex-col relative z-20">
        <div className="h-16 flex items-center px-6 relative">
          <Shield className="w-6 h-6 text-slate-100 mr-3" />
          <span className="font-bold text-lg tracking-tight text-slate-100">AgentGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-8 px-4 space-y-1">
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Core Interface</p>
          <Button variant="ghost" className="w-full justify-start bg-slate-800/50 text-slate-100 hover:bg-slate-800/80 hover:text-slate-100 border border-slate-700/50">
            <Crosshair className="mr-3 h-4 w-4 text-destructive" /> Command Center
          </Button>
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-slate-900/50">
            <Activity className="mr-3 h-4 w-4" /> Traffic Logs
          </Button>
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-slate-900/50">
            <ShieldCheck className="mr-3 h-4 w-4" /> Policies & Rules
          </Button>
          
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-10 mb-4">Infrastructure</p>
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-slate-900/50">
            <Key className="mr-3 h-4 w-4" /> API Keys
          </Button>
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-slate-900/50">
            <FileCode className="mr-3 h-4 w-4" /> Documentation
          </Button>
        </div>
        
        <div className="p-4 bg-slate-950">
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-slate-900/50">
            <Settings className="mr-3 h-4 w-4" /> Workspace Settings
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/40 via-[#02040a] to-[#02040a]">
        
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800/60 flex items-center justify-between px-8 bg-[#02040a]/80 backdrop-blur-md z-10 sticky top-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </div>
              <span className="text-xs font-mono font-medium text-emerald-500 tracking-wider">LIVE</span>
            </div>
            <div className="h-4 w-px bg-slate-800"></div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">ENV</span>
              <Badge variant="outline" className="px-2 py-0 h-6 font-mono text-xs border-slate-700 bg-slate-900 text-slate-300">production-core</Badge>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <Input placeholder="Query ID, IP, or ruleset..." className="w-64 pl-9 h-8 bg-slate-900/50 border-slate-800 focus:border-slate-600 focus:ring-0 transition-all font-mono text-xs text-slate-300 placeholder:text-slate-600 rounded-md" />
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-100 h-8 w-8 rounded-full">
                <Bell className="w-4 h-4" />
              </Button>
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center cursor-pointer hover:border-slate-500 transition-colors">
                <User className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8 relative z-0">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-3xl font-light tracking-tight text-slate-100">Command Center</h1>
              <p className="text-sm text-slate-500 mt-1 font-mono">T-24H THREAT ANALYSIS</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 h-9 px-4 text-xs font-mono tracking-wide rounded-md bg-transparent transition-all">
                <Zap className="mr-2 h-3 w-3" /> Run Demo Attack
              </Button>
              <Button className="bg-slate-100 hover:bg-white text-slate-900 border-0 h-9 px-5 text-xs font-mono tracking-wide font-bold rounded-md transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                <ShieldCheck className="mr-2 h-4 w-4" /> Run Safe Action
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            
            {/* Left Column: Hero Metric & Timeline */}
            <div className="lg:col-span-8 flex flex-col gap-8">
              
              {/* Hero Metric - Blocked Threats */}
              <div className="grid grid-cols-3 gap-1">
                {/* Primary Hero */}
                <div className="col-span-3 bg-gradient-to-br from-[#1c0a0f] to-[#0a0204] border border-destructive/20 rounded-xl p-8 relative overflow-hidden shadow-[0_0_40px_rgba(239,68,68,0.05)] flex items-center justify-between">
                  <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-destructive/10 rounded-full blur-3xl mix-blend-screen pointer-events-none"></div>
                  
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-destructive/10 rounded-lg border border-destructive/20">
                        <ShieldAlert className="w-5 h-5 text-destructive" />
                      </div>
                      <h2 className="text-sm font-mono font-bold tracking-widest text-destructive uppercase">Threats Blocked</h2>
                    </div>
                    <div className="flex items-baseline gap-4">
                      <span className="text-7xl font-mono font-light tracking-tighter text-slate-100">48</span>
                      <span className="text-sm font-mono text-destructive/70 mb-2">TODAY</span>
                    </div>
                  </div>
                  
                  <div className="w-48 h-24 border-b border-destructive/20 relative flex items-end">
                    {/* Abstract threat visualization */}
                    <div className="absolute inset-0 bg-gradient-to-t from-destructive/10 to-transparent"></div>
                    <div className="w-full flex items-end justify-between px-2 gap-1 pb-px">
                      {[1, 2, 1, 3, 2, 5, 2, 1, 4, 8, 3, 2, 1, 1].map((val, i) => (
                        <div key={i} className="w-full bg-destructive/40" style={{ height: `${val * 10}%` }}></div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Secondary KPIs */}
                <div className="col-span-3 grid grid-cols-4 gap-4 mt-3">
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-5">
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Total Requests</p>
                    <p className="text-2xl font-mono text-slate-200">14,209</p>
                  </div>
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-5">
                    <p className="text-[10px] font-mono text-emerald-500/70 uppercase tracking-widest mb-1">Permitted</p>
                    <p className="text-2xl font-mono text-emerald-400/90">14,152</p>
                  </div>
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-5 border-b-amber-500/30">
                    <p className="text-[10px] font-mono text-amber-500/70 uppercase tracking-widest mb-1">Review Required</p>
                    <p className="text-2xl font-mono text-amber-400">9</p>
                  </div>
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-5 border-b-orange-500/30">
                    <p className="text-[10px] font-mono text-orange-500/70 uppercase tracking-widest mb-1">High Risk Hits</p>
                    <p className="text-2xl font-mono text-orange-400">24</p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-[#050914] border border-slate-800 rounded-xl overflow-hidden flex flex-col mt-2">
                <div className="border-b border-slate-800/80 bg-slate-900/30 py-4 px-6 flex justify-between items-center">
                  <h3 className="text-sm font-mono font-semibold tracking-wide text-slate-300 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-slate-500" /> LIVE TRAFFIC STREAM
                  </h3>
                  <Button variant="link" className="h-auto p-0 text-[10px] font-mono text-slate-500 hover:text-slate-300">VIEW ALL &rarr;</Button>
                </div>
                <div className="p-0">
                  <div className="divide-y divide-slate-800/50">
                    {timeline.map((item, i) => {
                      const statusStyles =
                        item.status === 'allow'
                          ? { dot: 'bg-emerald-500/60 shadow-[0_0_8px_rgba(16,185,129,0.5)]', label: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' }
                          : item.status === 'block'
                          ? { dot: 'bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.8)]', label: 'text-destructive border-destructive/40 bg-destructive/10' }
                          : { dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]', label: 'text-amber-400 border-amber-500/30 bg-amber-500/10' };
                      const riskStyles = item.risk === 'HIGH'
                        ? 'text-orange-400 border-orange-500/30 bg-orange-500/10'
                        : 'text-slate-500 border-slate-700 bg-slate-900';
                      return (
                        <div key={i} className="p-4 px-6 flex items-center gap-5 hover:bg-slate-800/20 transition-colors group">
                          <div className="w-24 text-[11px] font-mono text-slate-500 flex-shrink-0">{item.time}</div>

                          <div className="flex items-center gap-2 w-28 flex-shrink-0">
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusStyles.dot}`}></div>
                            <span className={`text-[9px] font-mono font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-sm border ${statusStyles.label}`}>
                              {item.status.toUpperCase()}
                            </span>
                          </div>

                          <div className="w-32 flex-shrink-0">
                            <span className="font-mono text-xs text-slate-200">{item.action}</span>
                          </div>

                          <span className={`text-[9px] font-mono font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-sm border flex-shrink-0 ${riskStyles}`}>
                            {item.risk} RISK
                          </span>

                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-slate-400 truncate">{item.reason}</p>
                          </div>

                          <div className="flex items-center gap-3 text-right flex-shrink-0">
                            <span className="text-[10px] font-mono text-slate-500">{item.ip}</span>
                            <span className="text-[10px] font-mono text-slate-600 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">{item.id}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Defense Status */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-slate-900/20 border border-slate-800 rounded-xl overflow-hidden h-full flex flex-col">
                <div className="border-b border-slate-800/80 bg-slate-900/30 py-4 px-6">
                  <h3 className="text-sm font-mono font-semibold tracking-wide text-slate-300 flex items-center gap-2">
                    <Server className="w-4 h-4 text-slate-500" /> DEFENSE STATUS
                  </h3>
                </div>
                
                <div className="p-6 flex-1 flex flex-col gap-10">
                  
                  {/* Threat Velocity */}
                  <div>
                    <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-4">Threat Velocity (1H)</h4>
                    <div className="h-20 flex items-end gap-1 mb-2">
                      {[2, 4, 3, 8, 5, 2, 1, 4, 12, 15, 8, 4, 2, 1].map((h, i) => (
                        <div key={i} className="flex-1 bg-slate-800 rounded-t-[2px] relative group" style={{ height: `${Math.min(h * 6, 100)}%` }}>
                          {h > 10 && <div className="absolute top-0 inset-x-0 h-full bg-gradient-to-t from-destructive/20 to-destructive/80 rounded-t-[2px] border-t border-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)]" />}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-slate-600 uppercase">
                      <span>T-60m</span>
                      <span>Now</span>
                    </div>
                  </div>

                  <div className="h-px bg-slate-800/60 w-full"></div>

                  {/* Authentication */}
                  <div>
                    <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-4">Authentication</h4>
                    <div className="bg-[#02040a] rounded-md border border-slate-700/60 flex items-center p-1">
                      <div className="px-3 flex items-center justify-center">
                        <Key className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <div className="h-6 w-px bg-slate-800 mr-2"></div>
                      <input 
                        type="password" 
                        value="ag_live_x8f9a2b4c6d8e0f1" 
                        readOnly 
                        className="bg-transparent h-8 flex-1 px-2 text-xs font-mono text-slate-300 outline-none w-full"
                      />
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded">
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Compute Quota */}
                  <div className="mt-auto">
                    <div className="flex justify-between items-end mb-3">
                      <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest flex items-center gap-1">
                        <Cpu className="w-3 h-3" /> Compute Quota
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400">15%</span>
                    </div>
                    <Progress value={14.2} className="h-1.5 bg-slate-800 rounded-full" indicatorColor="bg-slate-300" />
                    <div className="mt-2 text-right">
                      <span className="text-xs font-mono text-slate-300">14.2k <span className="text-slate-600">/ 100k req</span></span>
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
