import { motion } from "framer-motion";
import { Award, CheckCircle2, Clock, ExternalLink, Lock } from "lucide-react";
import { Link } from "wouter";
import { useGetMyCertificate } from "@workspace/api-client-react";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function CertificateCard() {
  const { data: cert, isLoading, isError } = useGetMyCertificate();

  if (isLoading) return null;

  if (isError || !cert) {
    return (
      <div
        className="rounded-2xl p-5 flex items-start gap-4"
        style={{ background: "hsl(240 18% 8%)", border: "1px solid hsl(240 15% 14%)" }}
        data-testid="certificate-card-empty"
      >
        <div
          className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: "hsl(240 15% 12%)", border: "1px solid hsl(240 15% 18%)" }}
        >
          <Lock className="h-5 w-5" style={{ color: "hsl(215 16% 55%)" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white mb-0.5">Certificate locked</div>
          <p className="text-xs leading-relaxed" style={{ color: "hsl(215 16% 60%)" }}>
            Generate an API key and run your first allowed firewall check to earn your AgentGuard certificate.
          </p>
        </div>
        <Link
          href="/sdk"
          className="text-xs font-semibold whitespace-nowrap hover:underline self-center"
          style={{ color: "hsl(28 91% 60%)" }}
        >
          Set up SDK →
        </Link>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}${import.meta.env.BASE_URL}verify/${cert.uid}`.replace(
    /([^:]\/)\/+/g,
    "$1",
  );

  const pending = cert.pendingVerification === true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden"
      style={
        pending
          ? {
              background: "linear-gradient(135deg, hsl(38 92% 50% / 0.08), hsl(28 91% 60% / 0.04))",
              border: "1px solid hsl(38 92% 50% / 0.3)",
            }
          : {
              background: "linear-gradient(135deg, hsl(28 91% 60% / 0.08), hsl(257 55% 57% / 0.06))",
              border: "1px solid hsl(28 91% 60% / 0.25)",
            }
      }
      data-testid="certificate-card"
    >
      <div
        className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 relative"
        style={
          pending
            ? { background: "hsl(38 92% 50% / 0.15)", border: "1px solid hsl(38 92% 50% / 0.35)" }
            : { background: "hsl(28 91% 60% / 0.15)", border: "1px solid hsl(28 91% 60% / 0.35)" }
        }
      >
        <Award
          className="h-6 w-6"
          style={{ color: pending ? "hsl(38 92% 60%)" : "hsl(28 91% 65%)" }}
        />
        <div
          className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full flex items-center justify-center"
          style={{
            background: pending ? "hsl(38 92% 50%)" : "hsl(142 71% 45%)",
            border: "2px solid hsl(240 18% 8%)",
          }}
        >
          {pending ? (
            <Clock className="h-2.5 w-2.5 text-white" />
          ) : (
            <CheckCircle2 className="h-2.5 w-2.5 text-white" />
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          {pending ? (
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded inline-flex items-center gap-1"
              style={{ background: "hsl(38 92% 50% / 0.18)", color: "hsl(38 92% 65%)" }}
              data-testid="badge-pending-verification"
            >
              <Clock className="h-2.5 w-2.5" />
              Pending verification
            </span>
          ) : (
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ background: "hsl(28 91% 60% / 0.18)", color: "hsl(28 91% 70%)" }}
            >
              Certified
            </span>
          )}
          <span className="text-xs" style={{ color: "hsl(215 16% 55%)" }}>
            issued {formatDate(cert.issuedAt)}
          </span>
        </div>
        {pending && (
          <p className="text-[11px] mt-0.5 mb-1" style={{ color: "hsl(38 92% 65%)" }}>
            Verify your email to make this certificate live for visitors.
          </p>
        )}
        <div className="text-sm font-semibold text-white truncate" data-testid="certificate-card-app-name">
          {cert.appName}
        </div>
        <div className="text-xs font-mono truncate mt-0.5" style={{ color: "hsl(215 16% 50%)" }}>
          {cert.uid}
        </div>
      </div>

      <div className="flex flex-col gap-2 flex-shrink-0">
        <Link
          href="/certificates"
          className="text-xs font-semibold whitespace-nowrap hover:underline"
          style={{ color: "hsl(28 91% 60%)" }}
        >
          Share →
        </Link>
        <a
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs flex items-center gap-1 hover:underline"
          style={{ color: "hsl(215 16% 55%)" }}
          data-testid="certificate-card-public-link"
        >
          Verify <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </motion.div>
  );
}
