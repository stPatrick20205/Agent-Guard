import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { Award, CheckCircle2, Shield, AlertTriangle, Loader2, ArrowLeft } from "lucide-react";

type Certificate = {
  id: number;
  uid: string;
  appName: string;
  issuedAt: string;
  workspaceId: number;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function VerifyCertificate() {
  const [, params] = useRoute("/verify/:uid");
  const uid = params?.uid;
  const [cert, setCert] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) return;
    setLoading(true);
    fetch(`/api/certificates/public/${encodeURIComponent(uid)}`)
      .then(async (r) => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error(body?.error ?? "Certificate not found");
        }
        return r.json() as Promise<Certificate>;
      })
      .then((data) => setCert(data))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load certificate"))
      .finally(() => setLoading(false));
  }, [uid]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border/50 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold hover:opacity-80 transition-opacity">
            <Shield className="h-5 w-5 text-primary" />
            <span>AgentGuard</span>
          </Link>
          <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" /> Back to home
          </Link>
        </div>
      </header>

      <main className="flex-1 px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Certificate Verification</p>
            <h1 className="text-3xl font-bold">Public Verify</h1>
            <p className="text-muted-foreground text-sm mt-2">
              Anyone with this link can confirm the AI app below is monitored by AgentGuard.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-12 text-center">
              <div className="h-16 w-16 rounded-full bg-destructive/10 mx-auto mb-4 flex items-center justify-center">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Certificate not found</h2>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">{error}</p>
              <p className="text-xs text-muted-foreground mt-4">
                ID: <code className="font-mono">{uid}</code>
              </p>
            </div>
          ) : cert ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="rounded-2xl border border-primary/30 overflow-hidden relative bg-card">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
                <div className="p-10 flex flex-col items-center text-center space-y-6">
                  <div className="relative">
                    <div className="h-24 w-24 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                      <Award className="h-12 w-12 text-primary" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-green-500 flex items-center justify-center border-2 border-background">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                  </div>

                  <div>
                    <span className="inline-block mb-3 bg-primary/10 text-primary border-primary/30 border px-3 py-1 rounded-full text-xs font-semibold">
                      Verified · AgentGuard Certified
                    </span>
                    <h2 className="text-3xl font-bold">{cert.appName}</h2>
                    <p className="text-muted-foreground text-sm mt-2 max-w-sm">
                      This app uses AgentGuard to protect its AI agents from prompt injections,
                      data exfiltration, and unauthorised actions.
                    </p>
                  </div>

                  <div className="w-full border-t border-border/50 pt-6 grid grid-cols-2 gap-4 text-sm max-w-md">
                    <div className="text-left">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Issued</p>
                      <p className="font-medium">{formatDate(cert.issuedAt)}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Certificate ID</p>
                      <p className="font-mono text-xs break-all">{cert.uid}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center mt-8">
                <Link href="/">
                  <a className="text-xs text-muted-foreground hover:text-foreground">
                    Want a certificate for your AI app? Get AgentGuard →
                  </a>
                </Link>
              </div>
            </motion.div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
