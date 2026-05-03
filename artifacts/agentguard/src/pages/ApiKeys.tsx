import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Copy, RefreshCw, Loader2, CheckCircle2, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { useGetApiKey, useRegenerateApiKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

function formatDate(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" });
}

export default function ApiKeys() {
  const { data: apiKey, isLoading, refetch } = useGetApiKey();
  const regenerate = useRegenerateApiKey();
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleRegenerate = () => {
    regenerate.mutate(undefined, {
      onSuccess: (data) => {
        setNewKey(data.fullKey);
        setRevealed(true);
        refetch();
        toast.success("New API key generated. Copy it now — it won't be shown again.");
      },
      onError: () => {
        toast.error("Failed to regenerate API key.");
      },
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">API Keys</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your API key is used to authenticate SDK calls to the firewall
        </p>
      </div>

      <AnimatePresence>
        {newKey && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">New key generated</p>
                    <p className="text-xs text-muted-foreground">
                      Copy this now — it will not be shown again after you leave this page.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-background border border-border rounded-md px-3 py-2.5 break-all">
                    {revealed ? newKey : newKey.slice(0, 12) + "•".repeat(24)}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setRevealed(!revealed)}
                  >
                    {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(newKey)}
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            Current API Key
          </CardTitle>
          <CardDescription>
            Use this key in your SDK configuration. Keep it secret.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-48" />
            </div>
          ) : apiKey ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm font-mono bg-muted border border-border rounded-md px-3 py-2.5">
                    ag_live_{apiKey.keyPreview}
                    <span className="text-muted-foreground">{"•".repeat(28)}</span>
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled
                    title="Full keys are only shown once at creation. Regenerate below to get a copyable key."
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Created {formatDate(apiKey.createdAt)}</span>
                  <span>Last used {formatDate(apiKey.lastUsedAt)}</span>
                  <span className={`font-medium ${apiKey.active ? "text-green-400" : "text-red-400"}`}>
                    {apiKey.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground pt-1">
                  Only a preview is shown — the full key is hashed in our database and can never be displayed again.
                  If you've lost it, click <strong>Regenerate</strong> below to get a new one you can copy.
                </p>
              </div>

              <div className="pt-2 border-t border-border/50">
                <p className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-400" />
                  Regenerating will immediately invalidate your current key.
                </p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" disabled={regenerate.isPending}>
                      {regenerate.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="h-4 w-4 mr-2" />
                      )}
                      Regenerate Key
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Regenerate API key?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Your current key will stop working immediately. Any apps or scripts
                        using it will need to be updated with the new key.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleRegenerate}>
                        Regenerate
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No API key found.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Usage in Python SDK</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs font-mono bg-muted border border-border rounded-lg p-4 overflow-x-auto leading-relaxed">
{`from agentguard import AgentGuard

guard = AgentGuard(
    api_key="ag_live_${apiKey?.keyPreview ?? "<your-key>"}..."
)

decision = guard.check(
    action="send_email",
    payload={"to": "user@example.com"}
)

if decision.action == "block":
    return "Action blocked."`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
