import { useEffect, useState } from "react";
import { Loader2, Sparkles, Lightbulb, Wrench, AlertTriangle } from "lucide-react";
import { useExplainLog, type ActionLog } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

function decisionBadge(decision: ActionLog["decision"]) {
  if (decision === "allow")
    return <Badge className="bg-green-500/15 text-green-400 border-green-500/30 border text-xs">allow</Badge>;
  if (decision === "block")
    return <Badge className="bg-red-500/15 text-red-400 border-red-500/30 border text-xs">block</Badge>;
  return <Badge className="bg-yellow-500/15 text-yellow-400 border-yellow-500/30 border text-xs">review</Badge>;
}

function riskBadge(risk: ActionLog["riskLevel"]) {
  const colors: Record<string, string> = {
    low: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    critical: "bg-red-500/15 text-red-400 border-red-500/30",
  };
  return <Badge className={`${colors[risk]} border text-xs`}>{risk}</Badge>;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

type ExplainState = {
  loading: boolean;
  error: string | null;
  riskExplanation: string | null;
  suggestedFix: string | null;
  cached: boolean;
};

const EMPTY_EXPLAIN: ExplainState = {
  loading: false,
  error: null,
  riskExplanation: null,
  suggestedFix: null,
  cached: false,
};

export function LogDetailPanel({
  log,
  open,
  onClose,
}: {
  log: ActionLog | null;
  open: boolean;
  onClose: () => void;
}) {
  const explain = useExplainLog();
  const [state, setState] = useState<ExplainState>(EMPTY_EXPLAIN);

  useEffect(() => {
    if (!log || !open) return;
    if (log.aiRiskExplanation && log.aiSuggestedFix) {
      setState({
        loading: false,
        error: null,
        riskExplanation: log.aiRiskExplanation,
        suggestedFix: log.aiSuggestedFix,
        cached: true,
      });
      return;
    }
    setState({ ...EMPTY_EXPLAIN, loading: true });
    explain.mutate(
      { id: log.id },
      {
        onSuccess: (data) => {
          setState({
            loading: false,
            error: null,
            riskExplanation: data.riskExplanation,
            suggestedFix: data.suggestedFix,
            cached: data.cached,
          });
        },
        onError: () => {
          setState({ ...EMPTY_EXPLAIN, error: "Couldn't generate an AI explanation right now. Please try again." });
        },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [log?.id, open]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto" data-testid="log-detail-panel">
        {log && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2 mb-2">
                {decisionBadge(log.decision)}
                {riskBadge(log.riskLevel)}
                {log.promptInjectionDetected && (
                  <Badge className="bg-red-500/15 text-red-400 border-red-500/30 border text-xs">injection</Badge>
                )}
              </div>
              <SheetTitle className="font-mono text-base break-all">{log.action}</SheetTitle>
              <SheetDescription>
                {formatDate(log.createdAt)} · {formatTime(log.createdAt)}
                {log.appName ? ` · ${log.appName}` : ""}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 mt-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Firewall reason</p>
                <p className="text-sm">{log.reason}</p>
              </div>

              <div className="rounded-lg border border-primary/20 bg-primary/[0.04] p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">AI Analysis</span>
                  {state.cached && (
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground ml-auto">cached</span>
                  )}
                </div>

                {state.loading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating explanation…
                  </div>
                ) : state.error ? (
                  <div className="flex items-start gap-2 text-sm text-destructive py-2">
                    <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{state.error}</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {state.riskExplanation && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                          <span className="text-xs font-semibold text-amber-400">Why it's risky</span>
                        </div>
                        <p className="text-sm text-foreground/90 leading-relaxed">{state.riskExplanation}</p>
                      </div>
                    )}
                    {state.suggestedFix && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Wrench className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-xs font-semibold text-emerald-400">Suggested fix</span>
                        </div>
                        <p className="text-sm text-foreground/90 leading-relaxed">{state.suggestedFix}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Metadata</p>
                <dl className="text-xs grid grid-cols-3 gap-y-2">
                  <dt className="text-muted-foreground">Log ID</dt>
                  <dd className="col-span-2 font-mono">#{log.id}</dd>
                  <dt className="text-muted-foreground">Agent</dt>
                  <dd className="col-span-2 font-mono break-all">{log.agentId ?? "—"}</dd>
                  <dt className="text-muted-foreground">App user</dt>
                  <dd className="col-span-2 font-mono break-all">{log.appUserId ?? "—"}</dd>
                </dl>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
