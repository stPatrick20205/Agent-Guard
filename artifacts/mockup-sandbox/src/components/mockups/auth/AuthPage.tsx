import { Shield, ArrowRight, Lock, KeyRound, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthPage() {
  return (
    <div className="min-h-screen bg-[#020617] flex flex-col md:flex-row font-sans selection:bg-primary/30 selection:text-primary">
      <style>{`
        @keyframes float-grid {
          0% { background-position: 0 0; }
          100% { background-position: 40px 40px; }
        }
        .animate-float-grid {
          background-image: 
            linear-gradient(to right, rgba(251, 188, 36, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(251, 188, 36, 0.05) 1px, transparent 1px);
          background-size: 40px 40px;
          animation: float-grid 15s linear infinite;
        }
        
        @keyframes radar-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-radar { animation: radar-spin 4s linear infinite; transform-origin: center; }
        
        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        .animate-ping-slow { animation: ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}</style>

      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-24 xl:px-32 relative z-10 bg-[#050a1a] shadow-2xl border-r border-border/30">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-sm w-full mx-auto relative">
          <div className="flex items-center gap-3 mb-14">
            <div className="relative group cursor-pointer">
              <div className="absolute inset-0 bg-primary/20 blur-md rounded-xl group-hover:bg-primary/30 transition-colors" />
              <div className="relative p-2.5 bg-background rounded-xl border border-primary/30 shadow-[0_0_15px_rgba(251,188,36,0.15)]">
                <Shield className="w-7 h-7 text-primary" />
              </div>
            </div>
            <span className="font-bold text-2xl tracking-tight text-white drop-shadow-sm">AgentGuard</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight text-white">Initialize Firewall</h1>
          <p className="text-muted-foreground mb-10 font-medium leading-relaxed">Secure your LLM application in minutes. Create an account to generate your deployment key.</p>

          <form className="space-y-6">
            <div className="space-y-2 relative group">
              <Label htmlFor="email" className="text-foreground/90 font-semibold text-sm">Work Email</Label>
              <div className="relative">
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@company.com" 
                  className="h-14 pl-12 bg-[#020617] border-border/50 text-white font-mono text-sm placeholder:text-muted-foreground/50 focus:border-primary focus:ring-1 focus:ring-primary/50 focus:shadow-[0_0_20px_rgba(251,188,36,0.15)] transition-all"
                />
                <Network className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
            </div>
            
            <div className="space-y-2 relative group">
              <Label htmlFor="password" className="text-foreground/90 font-semibold text-sm">Master Password</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••••••" 
                  className="h-14 pl-12 bg-[#020617] border-border/50 text-white font-mono text-sm placeholder:text-muted-foreground/50 focus:border-primary focus:ring-1 focus:ring-primary/50 focus:shadow-[0_0_20px_rgba(251,188,36,0.15)] transition-all"
                />
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
            </div>

            <Button className="w-full h-14 text-base font-bold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 mt-4 shadow-[0_0_25px_rgba(251,188,36,0.25)] hover:shadow-[0_0_35px_rgba(251,188,36,0.4)] transition-all border border-primary/50 group">
              Generate Access Key <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-sm text-muted-foreground font-medium">
              Already secured? <a href="#" className="text-primary hover:text-primary/80 hover:underline font-bold transition-colors">Authenticate</a>
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Visuals */}
      <div className="hidden lg:flex flex-1 bg-[#020617] relative overflow-hidden items-center justify-center">
        {/* Animated Background */}
        <div className="absolute inset-0 animate-float-grid opacity-30" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-[#020617]/80 to-[#020617]" />
        
        {/* Central Visualization */}
        <div className="relative z-10 w-full max-w-lg aspect-square flex items-center justify-center">
          {/* Radar Circles */}
          <div className="absolute inset-0 border border-primary/10 rounded-full shadow-[inset_0_0_50px_rgba(251,188,36,0.05)]" />
          <div className="absolute inset-16 border border-primary/20 rounded-full" />
          <div className="absolute inset-32 border border-primary/30 rounded-full" />
          
          {/* Radar Scanner */}
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <div className="w-[50%] h-[50%] origin-bottom-right bg-gradient-to-br from-primary/30 to-transparent animate-radar opacity-50 blur-sm" />
          </div>

          {/* Central Shield */}
          <div className="relative z-20 bg-[#050a1a] p-6 rounded-full border border-primary/50 shadow-[0_0_40px_rgba(251,188,36,0.3)]">
            <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping-slow" />
            <Shield className="w-16 h-16 text-primary drop-shadow-[0_0_15px_rgba(251,188,36,0.8)]" />
          </div>

          {/* Floating Threat Nodes */}
          <div className="absolute top-1/4 left-1/4 flex flex-col items-center gap-1 group">
            <div className="w-3 h-3 bg-destructive rounded-full shadow-[0_0_10px_rgba(239,68,68,1)] relative">
              <div className="absolute -inset-2 border border-destructive/50 rounded-full animate-ping" />
            </div>
            <span className="text-[10px] font-mono text-destructive bg-destructive/10 px-1.5 rounded border border-destructive/20 backdrop-blur-sm">BLOCKED</span>
          </div>

          <div className="absolute bottom-1/3 right-1/4 flex flex-col items-center gap-1">
            <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-1.5 rounded border border-emerald-500/20 backdrop-blur-sm">SAFE</span>
          </div>

          <div className="absolute top-1/2 right-1/4 translate-x-12 -translate-y-12 flex flex-col items-center gap-1">
            <div className="w-3 h-3 bg-destructive rounded-full shadow-[0_0_10px_rgba(239,68,68,1)] relative">
              <div className="absolute -inset-2 border border-destructive/50 rounded-full animate-ping" style={{ animationDelay: '1s' }} />
            </div>
            <span className="text-[10px] font-mono text-destructive bg-destructive/10 px-1.5 rounded border border-destructive/20 backdrop-blur-sm">SQL INJ</span>
          </div>
        </div>

        {/* Text Overlay */}
        <div className="absolute bottom-16 left-0 right-0 text-center z-20">
          <h2 className="text-2xl font-bold mb-2 text-white drop-shadow-md">Active Threat Neutralization</h2>
          <p className="text-primary/80 font-mono text-sm tracking-widest uppercase">System Operational • Monitoring Traffic</p>
        </div>
      </div>
    </div>
  );
}
