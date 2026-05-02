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

export function Dashboard() {
  const timeline = [
    { time: "10:42:15 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d", ip: "192.168.1.42" },
    { time: "10:38:02 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a", ip: "10.0.0.5" },
    { time: "10:15:44 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p", ip: "172.16.0.9" },
    { time: "09:55:12 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r", ip: "10.0.0.5" },
    { time: "09:12:05 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t", ip: "192.168.1.88" },
  ];

  return (
    <div className="flex h-screen bg-[#020617] text-foreground font-sans overflow-hidden selection:bg-primary/30 selection:text-primary">
      <style>{`
        @keyframes scan-pulse {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          70% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
        .animate-scan-pulse { animation: scan-pulse 2s infinite; }
      `}</style>

      {/* Sidebar */}
      <aside className="w-64 border-r border-border/30 bg-[#050a1a] flex flex-col relative z-20 shadow-2xl">
        <div className="h-20 flex items-center px-6 border-b border-border/30 relative">
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <Shield className="w-7 h-7 text-primary mr-3 drop-shadow-[0_0_8px_rgba(251,188,36,0.5)]" />
          <span className="font-bold text-xl tracking-tight text-white">AgentGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          <p className="px-3 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-3">Core</p>
          <Button variant="secondary" className="w-full justify-start bg-secondary/60 text-white hover:bg-secondary/80 border border-border/50 shadow-sm">
            <LayoutDashboard className="mr-3 h-4 w-4 text-primary" /> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white hover:bg-secondary/40">
            <Activity className="mr-3 h-4 w-4" /> Traffic Logs
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white hover:bg-secondary/40">
            <ShieldCheck className="mr-3 h-4 w-4" /> Policies & Rules
          </Button>
          
          <p className="px-3 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mt-8 mb-3">Developers</p>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white hover:bg-secondary/40">
            <Key className="mr-3 h-4 w-4" /> API Keys
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white hover:bg-secondary/40">
            <FileCode className="mr-3 h-4 w-4" /> Documentation
          </Button>
        </div>
        
        <div className="p-4 border-t border-border/30 bg-background/30">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-white hover:bg-secondary/40">
            <Settings className="mr-3 h-4 w-4" /> Workspace Settings
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent pointer-events-none" />
        
        {/* Top bar */}
        <header className="h-20 border-b border-border/30 flex items-center justify-between px-8 bg-background/80 backdrop-blur-md z-10 sticky top-0">
          <div className="flex items-center gap-5">
            <div className="flex flex-col">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">Active Environment</span>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="px-3 py-1 font-mono text-sm border-border/50 bg-secondary/30 text-white shadow-sm">production-core</Badge>
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-scan-pulse" />
                  LIVE MONITORING
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input placeholder="Search event ID, IP, or rule..." className="w-72 pl-9 h-10 bg-[#050a1a] border-border/40 focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all font-mono text-sm" />
            </div>
            <div className="flex items-center gap-3 border-l border-border/40 pl-6">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white rounded-full hover:bg-secondary/50 relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
              </Button>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-secondary to-background border border-border/50 flex items-center justify-center shadow-inner cursor-pointer hover:border-primary/50 transition-colors">
                <User className="w-4 h-4 text-white/80" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8 relative z-0">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-4xl font-bold mb-2 tracking-tight text-white drop-shadow-sm">Command Center</h1>
              <p className="text-muted-foreground font-medium flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> Real-time threat analysis for the last 24 hours
              </p>
            </div>
            <div className="flex gap-4">
              <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/60 h-10 px-4 transition-all shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] bg-background">
                <Zap className="mr-2 h-4 w-4" /> Run Demo Attack
              </Button>
              <Button className="bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] transition-all h-10 px-5">
                <ShieldCheck className="mr-2 h-4 w-4" /> Run Safe Action
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-5 gap-5 mb-10">
            <Card className="bg-[#050a1a] border-border/30 shadow-lg">
              <CardContent className="p-6">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Total Requests</p>
                <h3 className="text-4xl font-bold text-white tracking-tight">14,209</h3>
              </CardContent>
            </Card>
            <Card className="bg-[#050a1a] border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/5 to-transparent opacity-50" />
              <CardContent className="p-6 relative">
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2">Permitted</p>
                <h3 className="text-4xl font-bold text-white tracking-tight group-hover:text-emerald-400 transition-colors">14,152</h3>
              </CardContent>
            </Card>
            <Card className="bg-[#050a1a] border-destructive/40 shadow-[0_0_25px_rgba(239,68,68,0.15)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-t from-destructive/10 to-transparent opacity-80" />
              <CardContent className="p-6 relative">
                <p className="text-xs font-bold text-destructive uppercase tracking-wider mb-2 flex items-center gap-2">
                  Blocked <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span></span>
                </p>
                <h3 className="text-4xl font-bold text-white tracking-tight drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">48</h3>
              </CardContent>
            </Card>
            <Card className="bg-[#050a1a] border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.05)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-amber-500/5 to-transparent opacity-50" />
              <CardContent className="p-6 relative">
                <p className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-2">Review Required</p>
                <h3 className="text-4xl font-bold text-white tracking-tight">9</h3>
              </CardContent>
            </Card>
            <Card className="bg-[#050a1a] border-orange-500/30 shadow-[0_0_20px_rgba(249,115,22,0.05)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-orange-500/5 to-transparent opacity-50" />
              <CardContent className="p-6 relative">
                <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-2">High Risk Hits</p>
                <h3 className="text-4xl font-bold text-white tracking-tight">24</h3>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Timeline */}
            <Card className="lg:col-span-2 bg-[#050a1a] border-border/40 shadow-xl overflow-hidden flex flex-col">
              <CardHeader className="border-b border-border/30 bg-background/40 py-5 px-6 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-primary" /> Live Traffic Stream
                </CardTitle>
                <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10">View Full Log &rarr;</Button>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <div className="divide-y divide-border/20">
                  {timeline.map((item, i) => (
                    <div key={i} className="p-5 flex items-start gap-5 hover:bg-secondary/30 transition-colors group cursor-pointer relative">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-primary/50 transition-colors" />
                      <div className="mt-0.5 relative">
                        {item.status === 'allow' && <div className="p-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/20"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></div>}
                        {item.status === 'block' && <div className="p-1.5 rounded-md bg-destructive/10 border border-destructive/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]"><XCircle className="w-5 h-5 text-destructive" /></div>}
                        {item.status === 'review' && <div className="p-1.5 rounded-md bg-amber-500/10 border border-amber-500/20"><AlertTriangle className="w-5 h-5 text-amber-500" /></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono text-sm font-bold text-white/90">{item.action}</span>
                          <Badge variant="outline" className={`text-[10px] px-2 py-0.5 h-5 border font-bold uppercase tracking-wider ${
                            item.status === 'allow' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            item.status === 'block' ? 'bg-destructive/10 text-destructive border-destructive/30 shadow-[0_0_8px_rgba(239,68,68,0.2)]' :
                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {item.status.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className={`text-[9px] px-1.5 py-0.5 h-4 border uppercase tracking-wider rounded-sm font-bold ${
                            item.risk === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-secondary/50 text-muted-foreground border-border/50'
                          }`}>
                            {item.risk} RISK
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground/90 font-medium truncate group-hover:text-white/80 transition-colors">{item.reason}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <div className="text-xs font-mono font-medium text-muted-foreground">{item.time}</div>
                        <div className="flex gap-2 items-center">
                          <span className="text-[10px] font-mono text-muted-foreground/60">{item.ip}</span>
                          <span className="text-[10px] font-mono text-primary/50 bg-primary/5 px-1 rounded">{item.id}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Threat Sparkline Mock */}
              <Card className="bg-[#050a1a] border-border/40 shadow-lg">
                <CardHeader className="pb-4 pt-5 px-6">
                  <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Threat Velocity (1H)</CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <div className="h-16 flex items-end gap-1 mb-2">
                    {[2, 4, 3, 8, 5, 2, 1, 4, 12, 15, 8, 4, 2, 1].map((h, i) => (
                      <div key={i} className="flex-1 bg-primary/20 rounded-t-sm hover:bg-primary/50 transition-colors cursor-pointer relative group" style={{ height: `${min(h * 6, 100)}%` }}>
                        {h > 10 && <div className="absolute -top-1 inset-x-0 h-1 bg-destructive rounded-t-sm shadow-[0_0_8px_rgba(239,68,68,0.8)]" />}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                    <span>T-60m</span>
                    <span>Now</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#050a1a] border-border/40 shadow-lg">
                <CardHeader className="pb-4 pt-5 px-6">
                  <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Authentication</CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <p className="text-sm font-medium text-white/80 mb-3">Environment Key</p>
                  <div className="flex items-center gap-0 bg-[#020617] rounded-lg border border-border/50 shadow-inner overflow-hidden focus-within:border-primary/50 transition-colors">
                    <div className="px-3 bg-secondary/30 border-r border-border/50 h-10 flex items-center justify-center">
                      <Key className="w-4 h-4 text-primary" />
                    </div>
                    <input 
                      type="password" 
                      value="ag_live_x8f9a2b4c6d8e0f1" 
                      readOnly 
                      className="bg-transparent h-10 flex-1 px-3 text-sm font-mono text-white/90 outline-none w-full"
                    />
                    <Button variant="ghost" className="h-10 px-3 rounded-none text-muted-foreground hover:text-white hover:bg-secondary/50">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#050a1a] border-border/40 shadow-lg">
                <CardHeader className="pb-2 pt-5 px-6">
                  <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex justify-between">
                    <span>Compute Quota</span>
                    <span className="text-white">15%</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-6">
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-sm font-medium text-white/80">Requests (Current Month)</span>
                    <span className="text-sm font-mono font-bold">14.2k <span className="text-muted-foreground font-normal">/ 100k</span></span>
                  </div>
                  <Progress value={14.2} className="h-2 bg-[#020617] border border-border/30 rounded-full overflow-hidden" indicatorColor="bg-gradient-to-r from-primary/50 to-primary" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Utility for chart mock
function min(a: number, b: number) { return a < b ? a : b; }
