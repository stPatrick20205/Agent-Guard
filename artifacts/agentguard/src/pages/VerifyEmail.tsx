import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Loader2, Mail, ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { verifyEmail, getGetMeQueryKey } from "@workspace/api-client-react";

type Status = "loading" | "verified" | "already_verified" | "expired" | "invalid" | "email_taken";

export default function VerifyEmail() {
  const [, params] = useRoute("/verify-email/:token");
  const token = params?.token;
  const [status, setStatus] = useState<Status>("loading");
  const [email, setEmail] = useState<string | null>(null);
  const qc = useQueryClient();

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    let cancelled = false;
    verifyEmail({ token })
      .then((data) => {
        if (cancelled) return;
        setStatus(data.status as Status);
        setEmail(data.email);
        if (data.status === "verified" || data.status === "already_verified") {
          qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("invalid");
      });
    return () => {
      cancelled = true;
    };
  }, [token, qc]);

  const config = {
    loading: { icon: Loader2, color: "hsl(257 55% 65%)", title: "Verifying your email…", body: "One moment.", spin: true },
    verified: { icon: CheckCircle2, color: "hsl(142 71% 55%)", title: "Email verified", body: "Thanks! Your AgentGuard account is now ready to receive alerts and your verification certificate.", spin: false },
    already_verified: { icon: CheckCircle2, color: "hsl(142 71% 55%)", title: "Already verified", body: "Your email was already confirmed — you're all set.", spin: false },
    expired: { icon: AlertTriangle, color: "hsl(45 93% 60%)", title: "Link expired", body: "This verification link has expired. Open the dashboard and click \"Resend email\" to get a fresh one.", spin: false },
    invalid: { icon: AlertTriangle, color: "hsl(0 84% 65%)", title: "Invalid link", body: "We couldn't recognise this verification link. Try requesting a new one from the dashboard.", spin: false },
    email_taken: { icon: AlertTriangle, color: "hsl(0 84% 65%)", title: "Email already in use", body: "Someone else claimed that email after you requested the change. Pick a different address from Settings.", spin: false },
  }[status];

  const Icon = config.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-4" style={{ borderBottom: "1px solid hsl(240 15% 10%)" }}>
        <div className="max-w-3xl mx-auto">
          <Link href="/" className="inline-flex items-center">
            <img src="/logos/agentguard-lockup-white.svg" alt="AgentGuard" className="h-7 w-auto block" />
          </Link>
        </div>
      </header>

      <main className="flex-1 px-6 py-16 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md rounded-2xl p-8 text-center"
          style={{
            background: "hsl(240 18% 8%)",
            border: "1px solid hsl(240 15% 14%)",
            boxShadow: "0 24px 60px hsl(240 25% 4% / 0.6)",
          }}
        >
          <div
            className="h-14 w-14 rounded-2xl mx-auto mb-5 flex items-center justify-center"
            style={{ background: `${config.color.replace(")", " / 0.10)")}`, border: `1px solid ${config.color.replace(")", " / 0.25)")}` }}
          >
            <Icon className={`h-6 w-6 ${config.spin ? "animate-spin" : ""}`} style={{ color: config.color }} />
          </div>
          <h1 className="font-display text-xl font-bold text-white mb-2">{config.title}</h1>
          <p className="text-sm leading-relaxed" style={{ color: "hsl(215 16% 60%)" }}>{config.body}</p>
          {email && (status === "verified" || status === "already_verified") && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono"
              style={{ background: "hsl(240 20% 6%)", border: "1px solid hsl(240 15% 14%)", color: "hsl(215 16% 70%)" }}>
              <Mail className="h-3 w-3" />
              {email}
            </div>
          )}
          <div className="mt-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #c45e0a, #F5821F)", color: "#0a0a0a" }}
            >
              Go to dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
