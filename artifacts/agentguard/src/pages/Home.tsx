import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight, Lock, Eye, Zap, Search } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <header className="fixed top-0 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Shield className="h-6 w-6 text-primary" />
            <span>AgentGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Log in
            </Link>
            <Button asChild className="hover-elevate">
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-20">
        {/* Hero Section */}
        <section className="container mx-auto px-4 pt-20 pb-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
              Built in 24h for Replit Buildathon
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-balance leading-tight">
              Your AI agent needs a <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-300">guardian</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              AgentGuard is a real-time firewall and monitoring layer for AI apps built on Replit. Intercept every action, block prompt injections, and enforce least-privilege rules instantly.
            </p>
            <div className="flex items-center justify-center gap-4 pt-8">
              <Button size="lg" asChild className="h-12 px-8 text-base hover-elevate">
                <Link href="/signup">
                  Start Building Securely <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base">
                <a href="#how-it-works">View Documentation</a>
              </Button>
            </div>
          </motion.div>
        </section>

        {/* The 4 Gaps Section */}
        <section className="container mx-auto px-4 py-24 border-t border-border/50">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold mb-4">The 4 Gaps We Fill</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Replit provides the infrastructure, but you are responsible for the AI's behavior. AgentGuard secures the application layer.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Prompt Injections", icon: Shield, desc: "Detect and block malicious inputs designed to hijack your agent's instructions before they execute." },
              { title: "Bulk Action Limits", icon: Zap, desc: "Prevent runaway agents from deleting databases or sending thousands of emails by rate-limiting actions." },
              { title: "Cross-User Access", icon: Lock, desc: "Ensure Agent A cannot access or modify Data B that belongs to a different user context." },
              { title: "Sensitive Data", icon: Eye, desc: "Monitor outputs and block the exfiltration of PII, API keys, or sensitive internal system data." }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border bg-card/50 hover:bg-card transition-colors"
              >
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-card">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>Built in 24h for the Replit Buildathon — May 2025</p>
        </div>
      </footer>
    </div>
  );
}
