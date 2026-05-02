import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Loader2, Shield, Filter, X } from "lucide-react";
import {
  useGetLogs,
  useGetLogById,
  type ActionLog,
  type GetLogsDecision,
  type GetLogsRiskLevel,
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LogDetailPanel } from "@/components/LogDetailPanel";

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

export default function Logs() {
  const [decision, setDecision] = useState<string>("all");
  const [riskLevel, setRiskLevel] = useState<string>("all");
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ActionLog | null>(null);

  const { data, isLoading } = useGetLogs({
    decision: decision !== "all" ? (decision as GetLogsDecision) : undefined,
    riskLevel: riskLevel !== "all" ? (riskLevel as GetLogsRiskLevel) : undefined,
    action: action || undefined,
    page,
    limit: 20,
  });

  // Read ?logId=N once for deep-link handling
  const [deepLinkId] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const raw = new URLSearchParams(window.location.search).get("logId");
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  });

  // If we have a deep link AND it's not in the current page, fetch it directly.
  // This guarantees email deep links resolve regardless of pagination/filters.
  const inPage = deepLinkId != null && data?.logs?.some((l) => l.id === deepLinkId);
  const deepLinkEnabled =
    deepLinkId != null && data != null && !inPage && selected?.id !== deepLinkId;
  const { data: deepLinkLog } = useGetLogById(deepLinkId ?? 0, {
    query: {
      enabled: deepLinkEnabled,
      queryKey: [`/api/logs/${deepLinkId ?? 0}`] as const,
    },
  });

  // Auto-open the detail sheet when the wanted log is available
  useEffect(() => {
    if (deepLinkId == null) return;
    if (selected?.id === deepLinkId) return;
    const fromPage = data?.logs?.find((l) => l.id === deepLinkId);
    if (fromPage) {
      setSelected(fromPage);
    } else if (deepLinkLog && deepLinkLog.id === deepLinkId) {
      setSelected(deepLinkLog);
    }
  }, [deepLinkId, data?.logs, deepLinkLog, selected?.id]);

  const hasFilters = decision !== "all" || riskLevel !== "all" || action;

  const clearFilters = () => {
    setDecision("all");
    setRiskLevel("all");
    setAction("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Action Logs</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Full audit trail of every firewall decision · click any row for AI analysis
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter by action..."
                className="pl-9"
                value={action}
                onChange={(e) => {
                  setAction(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <Select
              value={decision}
              onValueChange={(v) => {
                setDecision(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-36">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Decision" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All decisions</SelectItem>
                <SelectItem value="allow">Allow</SelectItem>
                <SelectItem value="block">Block</SelectItem>
                <SelectItem value="review">Review</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={riskLevel}
              onValueChange={(v) => {
                setRiskLevel(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Risk" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All risk levels</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !data?.logs?.length ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Shield className="h-10 w-10 mb-3 opacity-20" />
              <p className="text-sm font-medium">No logs found</p>
              <p className="text-xs mt-1">
                {hasFilters ? "Try clearing your filters." : "Integrate the SDK to start logging actions."}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="pl-6 w-24">Decision</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead className="hidden md:table-cell">Reason</TableHead>
                    <TableHead className="w-20">Risk</TableHead>
                    <TableHead className="hidden sm:table-cell w-24 text-right pr-6">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.logs.map((log, i) => (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className={`border-border/50 cursor-pointer ${
                        log.decision === "block"
                          ? "bg-red-500/5 hover:bg-red-500/10"
                          : log.decision === "review"
                          ? "bg-yellow-500/5 hover:bg-yellow-500/10"
                          : "hover:bg-muted/30"
                      } transition-colors`}
                      onClick={() => setSelected(log)}
                      data-testid={`log-row-${log.id}`}
                    >
                      <TableCell className="pl-6 py-3">{decisionBadge(log.decision)}</TableCell>
                      <TableCell className="py-3">
                        <span className="font-mono text-xs">{log.action}</span>
                        {log.promptInjectionDetected && (
                          <span className="ml-2 text-xs text-red-400">injection</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell py-3 text-sm text-muted-foreground max-w-xs truncate">
                        {log.reason}
                      </TableCell>
                      <TableCell className="py-3">{riskBadge(log.riskLevel)}</TableCell>
                      <TableCell className="hidden sm:table-cell py-3 text-right pr-6 text-xs text-muted-foreground">
                        <div>{formatTime(log.createdAt)}</div>
                        <div className="text-muted-foreground/60">{formatDate(log.createdAt)}</div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>

              {data.total > 20 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-border/50">
                  <span className="text-sm text-muted-foreground">
                    {data.total} total · page {page} of {Math.ceil(data.total / 20)}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= Math.ceil(data.total / 20)}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <LogDetailPanel log={selected} open={selected !== null} onClose={() => setSelected(null)} />
    </div>
  );
}
