import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Shield, Loader2, AlertCircle, Lock } from "lucide-react";
import { useLogin } from "@workspace/api-client-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    login.mutate(
      { data: { email, password } },
      {
        onSuccess: () => {
          setLocation("/dashboard");
        },
        onError: (err: unknown) => {
          const apiError = err as { data?: { error?: string }; message?: string };
          setError(apiError?.data?.error ?? apiError?.message ?? "Invalid credentials.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-dots opacity-40" />
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, hsl(257 55% 57% / 0.12) 0%, transparent 70%)" }} />
      <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, hsl(28 91% 54% / 0.10) 0%, transparent 70%)" }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <div className="h-10 w-10 rounded-xl flex-shrink-0 flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #c45e0a, #F5821F)", boxShadow: "0 0 20px hsl(28 91% 54% / 0.4)" }}>
            <Shield className="h-5 w-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">AgentGuard</span>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8" style={{
          background: "hsl(240 18% 8%)",
          border: "1px solid hsl(240 15% 14%)",
          boxShadow: "0 0 0 1px hsl(240 15% 14%), 0 24px 60px hsl(240 25% 4% / 0.8)"
        }}>
          <h1 className="font-display text-2xl font-bold mb-1 text-center">Welcome back</h1>
          <p className="text-sm text-center mb-8" style={{ color: "hsl(215 16% 48%)" }}>
            Sign in to your account to continue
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
              <div className="relative input-glow rounded-lg transition-all"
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
              <div className="relative input-glow rounded-lg transition-all"
                style={{ border: "1px solid hsl(240 15% 18%)", background: "hsl(240 20% 6%)" }}>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full px-4 py-3 bg-transparent text-sm text-white placeholder-muted-foreground outline-none rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              className="w-full h-11 rounded-xl font-semibold text-sm btn-gradient flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {login.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign in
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
          No account?{" "}
          <Link href="/signup" className="font-medium hover:underline" style={{ color: "hsl(28 91% 60%)" }}>
            Create one free
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
