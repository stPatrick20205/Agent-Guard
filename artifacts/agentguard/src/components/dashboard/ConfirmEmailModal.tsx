import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, CheckCircle2, X, Loader2, AlertCircle } from "lucide-react";
import { useGetMe, useResendVerificationEmail } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";

const DISMISS_STORAGE_KEY = "ag_confirm_email_dismissed_until";
const DISMISS_DURATION_MS = 30 * 60 * 1000;

function getDismissedUntil(): number {
  try {
    const v = sessionStorage.getItem(DISMISS_STORAGE_KEY);
    return v ? Number(v) : 0;
  } catch {
    return 0;
  }
}

export function ConfirmEmailModal() {
  const qc = useQueryClient();
  const { data: me } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
      // Poll every 8s so the modal disappears the moment verification completes
      // in another tab (or after the user clicks the email link).
      refetchInterval: (q) => {
        const data = q.state.data as { user?: { emailVerifiedAt?: string | null } } | undefined;
        return data?.user?.emailVerifiedAt ? false : 8000;
      },
    },
  });
  const resend = useResendVerificationEmail();

  const verified = !!me?.user?.emailVerifiedAt;
  const email = me?.user?.email ?? "";

  const [dismissed, setDismissed] = useState(() => Date.now() < getDismissedUntil());
  const [justSent, setJustSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Reset dismissal once verified so future deliveries can show the modal again if needed
  useEffect(() => {
    if (verified) {
      try { sessionStorage.removeItem(DISMISS_STORAGE_KEY); } catch {}
    }
  }, [verified]);

  // Cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  if (!me?.user || verified || dismissed) return null;

  const handleResend = () => {
    setErrorMsg(null);
    resend.mutate(undefined, {
      onSuccess: (data) => {
        if (data.alreadyVerified) {
          qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
          return;
        }
        setJustSent(true);
        setCooldown(data.cooldownSecondsRemaining || 60);
        setTimeout(() => setJustSent(false), 3500);
      },
      onError: (err: unknown) => {
        const apiErr = err as { data?: { error?: string }; status?: number };
        setErrorMsg(apiErr?.data?.error ?? "Couldn't send the email — please try again.");
        if (apiErr?.status === 429) setCooldown(60);
      },
    });
  };

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now() + DISMISS_DURATION_MS));
    } catch {}
    setDismissed(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="confirm-email-modal"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 sm:p-6"
        style={{ background: "hsl(240 25% 4% / 0.55)", backdropFilter: "blur(8px)" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-email-title"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="relative w-full max-w-md rounded-2xl p-6 sm:p-7"
          style={{
            background: "hsl(240 18% 8%)",
            border: "1px solid hsl(28 91% 54% / 0.25)",
            boxShadow: "0 30px 80px hsl(240 25% 2% / 0.7), 0 0 0 1px hsl(28 91% 54% / 0.18)",
          }}
        >
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute top-3 right-3 h-8 w-8 rounded-lg flex items-center justify-center hover:bg-white/5 text-muted-foreground"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>

          <div
            className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center"
            style={{ background: "hsl(28 91% 54% / 0.12)", border: "1px solid hsl(28 91% 54% / 0.25)" }}
          >
            <Mail className="h-5 w-5" style={{ color: "hsl(28 91% 65%)" }} />
          </div>

          <h2 id="confirm-email-title" className="font-display text-lg font-bold text-white mb-1.5">
            Confirm your email
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "hsl(215 16% 60%)" }}>
            Verify <strong style={{ color: "white" }}>{email}</strong> to receive alerts and unlock your verification certificate.
          </p>

          {justSent && (
            <div
              className="mt-4 flex items-start gap-2 p-3 rounded-lg text-xs"
              style={{ background: "hsl(142 71% 45% / 0.08)", border: "1px solid hsl(142 71% 45% / 0.25)", color: "hsl(142 71% 65%)" }}
            >
              <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Verification email sent — check your inbox (and spam folder).</span>
            </div>
          )}

          {errorMsg && (
            <div
              className="mt-4 flex items-start gap-2 p-3 rounded-lg text-xs"
              style={{ background: "hsl(0 84% 60% / 0.08)", border: "1px solid hsl(0 84% 60% / 0.25)", color: "hsl(0 84% 70%)" }}
            >
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleDismiss}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:bg-white/[0.04]"
              style={{ color: "hsl(215 16% 65%)", border: "1px solid hsl(240 15% 16%)" }}
            >
              Remind me later
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resend.isPending || cooldown > 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #c45e0a, #F5821F)", color: "#0a0a0a" }}
            >
              {resend.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
              ) : cooldown > 0 ? (
                <>Resend in {cooldown}s</>
              ) : (
                <>Resend email</>
              )}
            </button>
          </div>

          <p className="mt-4 text-[11px] text-center" style={{ color: "hsl(215 16% 38%)" }}>
            You can keep using the dashboard — alerts and the public badge activate the moment you verify.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
