import { 
  Shield, LayoutDashboard, Activity, BookOpen, Key, FileCode, Settings, 
  Search, Bell, User, CheckCircle2, XCircle, AlertTriangle, Copy, 
  PlaySquare, ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export function Dashboard() {
  const timeline = [
    { time: "10:42 AM", action: "send_email", status: "block", risk: "HIGH", reason: "Prompt injection detected in 'body' parameter", id: "evt_9x8d" },
    { time: "10:38 AM", action: "query_users", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_7f2a" },
    { time: "10:15 AM", action: "bulk_export", status: "review", risk: "HIGH", reason: "Bulk data extraction pattern detected", id: "evt_3m9p" },
    { time: "09:55 AM", action: "update_profile", status: "allow", risk: "LOW", reason: "Passed all security checks", id: "evt_1k4r" },
    { time: "09:12 AM", action: "delete_database", status: "block", risk: "HIGH", reason: "Action not permitted by current ruleset", id: "evt_5c6t" },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground font-sans overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-border/50 bg-secondary/30 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border/50">
          <Shield className="w-6 h-6 text-primary mr-3" />
          <span className="font-bold text-lg tracking-wide">AgentGuard</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          <Button variant="secondary" className="w-full justify-start bg-secondary/80 text-foreground hover:bg-secondary">
            <LayoutDashboard className="mr-3 h-4 w-4" /> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-secondary/50">
            <Activity className="mr-3 h-4 w-4" /> Logs
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-secondary/50">
            <ShieldCheck className="mr-3 h-4 w-4" /> Rules
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-secondary/50">
            <Key className="mr-3 h-4 w-4" /> API Keys
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-secondary/50">
            <FileCode className="mr-3 h-4 w-4" /> SDK Docs
          </Button>
        </div>
        
        <div className="p-4 border-t border-border/50">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-secondary/50">
            <Settings className="mr-3 h-4 w-4" /> Settings
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar */}
        <header className="h-16 border-b border-border/50 flex items-center justify-between px-8 bg-background/50 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="px-3 py-1 font-medium border-border">Acme Corp Workspace</Badge>
            <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active — Monitoring
            </Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search logs..." className="w-64 pl-9 h-9 bg-secondary/30 border-border/50" />
            </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full">
              <Bell className="w-5 h-5" />
            </Button>
            <div className="w-8 h-8 rounded-full bg-secondary border border-border/50 flex items-center justify-center">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Overview</h1>
              <p className="text-muted-foreground">Security metrics for the last 24 hours.</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive">
                <PlaySquare className="mr-2 h-4 w-4" /> Run Demo Attack
              </Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <PlaySquare className="mr-2 h-4 w-4" /> Run Safe Action
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            <Card className="bg-secondary/20 border-border/50">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Actions</p>
                <h3 className="text-3xl font-bold">14,209</h3>
              </CardContent>
            </Card>
            <Card className="bg-secondary/20 border-border/50">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-emerald-500/80 mb-1">Allowed</p>
                <h3 className="text-3xl font-bold text-emerald-500">14,152</h3>
              </CardContent>
            </Card>
            <Card className="bg-secondary/20 border-destructive/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-destructive/5" />
              <CardContent className="p-6 relative">
                <p className="text-sm font-medium text-destructive/80 mb-1">Blocked</p>
                <h3 className="text-3xl font-bold text-destructive">48</h3>
              </CardContent>
            </Card>
            <Card className="bg-secondary/20 border-amber-500/30">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-amber-500/80 mb-1">Review Req.</p>
                <h3 className="text-3xl font-bold text-amber-500">9</h3>
              </CardContent>
            </Card>
            <Card className="bg-secondary/20 border-orange-500/30">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-orange-500/80 mb-1">Injection Warnings</p>
                <h3 className="text-3xl font-bold text-orange-500">24</h3>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Timeline */}
            <Card className="lg:col-span-2 bg-background border-border/50 shadow-sm">
              <CardHeader className="border-b border-border/50 flex flex-row items-center justify-between py-4">
                <CardTitle className="text-lg">Recent Activity</CardTitle>
                <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">View all logs</Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {timeline.map((item, i) => (
                    <div key={i} className="p-4 flex items-start gap-4 hover:bg-secondary/10 transition-colors">
                      <div className="mt-1">
                        {item.status === 'allow' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                        {item.status === 'block' && <XCircle className="w-5 h-5 text-destructive" />}
                        {item.status === 'review' && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono text-sm font-semibold">{item.action}</span>
                          <Badge variant="outline" className={`text-xs px-2 py-0 h-5 border-none ${
                            item.status === 'allow' ? 'bg-emerald-500/10 text-emerald-500' :
                            item.status === 'block' ? 'bg-destructive/10 text-destructive' :
                            'bg-amber-500/10 text-amber-500'
                          }`}>
                            {item.status.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-4 border-none rounded-sm ${
                            item.risk === 'HIGH' ? 'bg-orange-500/20 text-orange-500' : 'bg-secondary text-muted-foreground'
                          }`}>
                            {item.risk} RISK
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{item.reason}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground mb-1">{item.time}</div>
                        <div className="text-[10px] font-mono text-muted-foreground/50">{item.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Right Column */}
            <div className="space-y-6">
              <Card className="bg-background border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Quick Connect</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-3">Active Workspace API Key</p>
                  <div className="flex items-center gap-2 p-2 bg-secondary/50 rounded-md border border-border/50">
                    <Key className="w-4 h-4 text-muted-foreground ml-1" />
                    <code className="text-sm font-mono flex-1 text-foreground/90">ag_live_••••••••••••••••</code>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-background border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Rate Limit Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-medium">Actions this minute</span>
                    <span className="text-sm font-mono">3 / 20</span>
                  </div>
                  <Progress value={15} className="h-2 bg-secondary" indicatorColor="bg-primary" />
                </CardContent>
              </Card>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
