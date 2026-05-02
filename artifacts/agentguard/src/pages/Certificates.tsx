import { motion } from "framer-motion";
import { Award, Share2, Shield, Copy, CheckCircle2, ExternalLink, Twitter, Linkedin } from "lucide-react";
import { useState } from "react";
import { useGetMyCertificate, useGetMe } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function Certificates() {
  const { data: cert, isLoading } = useGetMyCertificate();
  const { data: me } = useGetMe();
  const [copied, setCopied] = useState(false);

  const publicUrl = cert
    ? `${window.location.origin}${import.meta.env.BASE_URL}verify/${cert.uid}`.replace(/([^:]\/)\/+/g, "$1")
    : null;

  const shareText = cert
    ? `${cert.appName} is now AgentGuard Certified — protecting its AI agents from prompt injections, data exfiltration, and unauthorised actions.`
    : "";

  const xUrl = cert && publicUrl
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(publicUrl)}`
    : "#";

  const linkedInUrl = cert && publicUrl
    ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`
    : "#";

  const handleCopy = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Verification Certificate</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Proof that your AI app runs with AgentGuard protection
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-8 space-y-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-4 w-32" />
          </CardContent>
        </Card>
      ) : cert ? (
        <>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border-primary/30 overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center space-y-5">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                      <Award className="h-10 w-10 text-primary" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-green-500 flex items-center justify-center border-2 border-background">
                      <CheckCircle2 className="h-3 w-3 text-white" />
                    </div>
                  </div>

                  <div>
                    <Badge className="mb-3 bg-primary/10 text-primary border-primary/30 border">
                      AgentGuard Certified
                    </Badge>
                    <h2 className="text-2xl font-bold">{cert.appName}</h2>
                    <p className="text-muted-foreground text-sm mt-1">
                      operated by {me?.user?.email}
                    </p>
                  </div>

                  <div className="w-full border-t border-border/50 pt-5 grid grid-cols-2 gap-4 text-sm">
                    <div className="text-left">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Issued</p>
                      <p className="font-medium">{formatDate(cert.issuedAt)}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Certificate ID</p>
                      <p className="font-mono text-xs truncate">{cert.uid}</p>
                    </div>
                  </div>

                  <div className="w-full space-y-2 pt-2">
                    <p className="text-xs text-muted-foreground">
                      This certificate verifies that {cert.appName} uses AgentGuard to protect its AI agents from
                      prompt injections, data exfiltration, and unauthorized access.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Share2 className="h-4 w-4 text-primary" />
                Share Your Certificate
              </CardTitle>
              <CardDescription>
                Anyone with this link can verify your certification status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono bg-muted border border-border rounded-md px-3 py-2.5 truncate">
                  {publicUrl}
                </code>
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <Button variant="outline" size="icon" asChild>
                  <a href={publicUrl!} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>

              <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <a href={xUrl} target="_blank" rel="noopener noreferrer">
                    <Twitter className="h-4 w-4 mr-2" />
                    Share on X
                  </a>
                </Button>
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <a href={linkedInUrl} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="h-4 w-4 mr-2" />
                    Share on LinkedIn
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="border-border/50">
          <CardContent className="p-12 flex flex-col items-center text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Shield className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="font-semibold mb-2">Certificate not yet issued</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Your certificate is automatically issued after your first firewall check.
              Integrate the SDK and run an action to receive your certificate.
            </p>
            <Button variant="outline" className="mt-6" asChild>
              <a href="/sdk">Set up the SDK</a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
