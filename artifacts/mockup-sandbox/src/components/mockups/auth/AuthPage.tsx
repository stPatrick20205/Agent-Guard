import { Shield, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row font-sans">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-24 xl:px-32">
        <div className="max-w-sm w-full mx-auto">
          <div className="flex items-center gap-2 mb-12">
            <div className="p-2 bg-secondary/50 rounded-lg border border-border/50">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <span className="font-bold text-xl tracking-wide text-foreground">AgentGuard</span>
          </div>

          <h1 className="text-3xl font-bold mb-2 tracking-tight">Start protecting your AI app</h1>
          <p className="text-muted-foreground mb-8">Create an account to get your API key and set up your first firewall rules.</p>

          <form className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground/80">Work Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="you@company.com" 
                className="h-12 bg-secondary/20 border-border/50 focus:border-primary/50 focus:ring-primary/20"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground/80">Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                className="h-12 bg-secondary/20 border-border/50 focus:border-primary/50 focus:ring-primary/20"
              />
            </div>

            <Button className="w-full h-12 text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 mt-2 shadow-[0_0_20px_rgba(251,191,36,0.15)]">
              Create account
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account? <a href="#" className="text-primary hover:underline font-medium">Log in</a>
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Value Prop */}
      <div className="hidden md:flex flex-1 bg-secondary/30 border-l border-border/50 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-md relative z-10">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-4 leading-tight">Ship your AI features with absolute confidence.</h2>
            <p className="text-lg text-muted-foreground">Join the next generation of builders securing their applications at the model layer.</p>
          </div>

          <div className="space-y-6">
            {[
              { title: "Real-time Firewall", desc: "Block prompt injections before they hit your model." },
              { title: "Least-Privilege Rules", desc: "Ensure agents only access what they absolutely need." },
              { title: "Drop-in SDK", desc: "Integration takes less than 2 minutes." }
            ].map((feature, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-xl bg-background/50 border border-border/50 backdrop-blur-sm">
                <div className="mt-0.5"><CheckCircle2 className="w-5 h-5 text-primary" /></div>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
