import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Shield, Loader2, AlertCircle, CheckCircle2, Zap } from "lucide-react";
import { useSignup } from "@workspace/api-client-react";

const BENEFITS = [
  "Real-time prompt injection detection",
  "Least-privilege rule enforcement",
  "Full audit trail of every AI action",
  "Drop-in Python SDK — 2 minute setup",
];

export default function Signup() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const signup = useSignup();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    signup.mutate(
      { data: { email, password } },
      {
        onSuccess: () => {
          setLocation("/dashboard");
        },
        onError: (err: unknown) => {
          const apiError = err as { data?: { error?: string }; message?: string };
          setError(apiError?.data?.error ?? apiError?.message ?? "Something went wrong.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-dots opacity-40" />
      <div className="absolute -top-40 right-1/4 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, hsl(257 55% 57% / 0.10) 0%, transparent 70%)" }} />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[400px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, hsl(28 91% 54% / 0.08) 0%, transparent 70%)" }} />

      {/* Left panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 lg:px-16 relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="flex items-center gap-2.5 mb-10">
            <div className="h-10 w-10 rounded-xl flex-shrink-0 flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #c45e0a, #F5821F)", boxShadow: "0 0 20px hsl(28 91% 54% / 0.4)" }}>
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">AgentGuard</span>
          </div>

          <div className="rounded-2xl p-8" style={{
            background: "hsl(240 18% 8%)",
            border: "1px solid hsl(240 15% 14%)",
            boxShadow: "0 0 0 1px hsl(240 15% 14%), 0 24px 60px hsl(240 25% 4% / 0.8)"
          }}>
            <h1 className="font-display text-2xl font-bold mb-1">Protect your AI app</h1>
            <p className="text-sm mb-8" style={{ color: "hsl(215 16% 48%)" }}>
              Free forever. Get your API key in seconds.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg text-sm"
                  style={{ background: "hsl(0 84% 60% / 0.10)", border: "1px solid hsl(0 84% 60% / 0.25)", color: "hsl(0 84% 65%)" }}>
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium" style={{ color: "hsl(210 20% 80%)" }}>
                  Email
                </label>
                <div className="input-glow rounded-lg transition-all"
                  style={{ border: "1px solid hsl(240 15% 18%)", background: "hsl(240 20% 6%)" }}>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    autoComplete="email"
                    className="w-full px-4 py-3 bg-transparent text-sm text-white placeholder-muted-foreground outline-none rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-sm font-medium" style={{ color: "hsl(210 20% 80%)" }}>
                  Password
                </label>
                <div className="input-glow rounded-lg transition-all"
                  style={{ border: "1px solid hsl(240 15% 18%)", background: "hsl(240 20% 6%)" }}>
                  <input
                    id="password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full px-4 py-3 bg-transparent text-sm text-white placeholder-muted-foreground outline-none rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={signup.isPending}
                className="w-full h-11 rounded-xl font-semibold text-sm btn-gradient flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {signup.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Create free account
                  </>
                )}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full" style={{ borderTop: "1px solid hsl(240 15% 14%)" }} />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-card" style={{ color: "hsl(215 16% 40%)" }}>or</span>
                </div>
              </div>

              <button
                type="button"
                className="w-full h-11 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all hover:bg-white/5"
                style={{ border: "1px solid hsl(240 15% 18%)", color: "hsl(210 20% 80%)" }}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                Continue with Replit
              </button>
            </form>
          </div>

          <p className="text-sm text-center mt-6" style={{ color: "hsl(215 16% 48%)" }}>
            Already have an account?{" "}
            <Link href="/login" className="font-medium hover:underline" style={{ color: "hsl(28 91% 60%)" }}>
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right panel — benefits */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center px-16 relative"
        style={{ borderLeft: "1px solid hsl(240 15% 10%)", background: "hsl(240 25% 4%)" }}>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-sm"
        >
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-6"
              style={{ background: "hsl(28 91% 54% / 0.1)", border: "1px solid hsl(28 91% 54% / 0.2)", color: "hsl(28 91% 65%)" }}>
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Free forever · No credit card
            </div>
            <h2 className="font-display text-2xl font-bold mb-3">Ship AI with confidence</h2>
            <p className="text-sm leading-relaxed" style={{ color: "hsl(215 16% 48%)" }}>
              Join builders who trust AgentGuard to guard their AI agents in production.
            </p>
          </div>

          <div className="space-y-4">
            {BENEFITS.map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "hsl(142 71% 45% / 0.12)", border: "1px solid hsl(142 71% 45% / 0.25)" }}>
                  <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "hsl(142 71% 55%)" }} />
                </div>
                <span className="text-sm" style={{ color: "hsl(210 20% 80%)" }}>{benefit}</span>
              </motion.div>
            ))}
          </div>

          {/* Mini terminal preview */}
          <div className="mt-10 rounded-xl overflow-hidden"
            style={{ border: "1px solid hsl(240 15% 14%)", background: "hsl(240 20% 5%)" }}>
            <div className="flex items-center gap-1.5 px-4 py-2.5"
              style={{ borderBottom: "1px solid hsl(240 15% 12%)", background: "hsl(240 20% 7%)" }}>
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: "hsl(0 84% 60% / 0.6)" }} />
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: "hsl(45 93% 47% / 0.6)" }} />
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: "hsl(142 71% 45% / 0.6)" }} />
              <span className="ml-2 text-xs font-mono" style={{ color: "hsl(215 16% 40%)" }}>agent.py</span>
            </div>
            <pre className="p-4 text-xs font-mono leading-relaxed" style={{ color: "hsl(215 16% 65%)" }}>{`guard = agentguard.init(api_key)

result = guard.check(
  action="send_email",
  payload={"body": agent_output},
)

if result.decision == `}<span style={{ color: "hsl(142 71% 55%)" }}>"allow"</span>{`:
  send_email(output)`}</pre>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
