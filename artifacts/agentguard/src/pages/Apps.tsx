import { motion } from "framer-motion";
import { Link } from "wouter";
import { Boxes, Activity, Ban, CheckCircle2, Clock, Award, AlertCircle } from "lucide-react";
import { useListApps, type App } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

function formatRelative(iso: string) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, { bg: string; ring: string }> = {
    active: { bg: "hsl(142 71% 50%)", ring: "hsl(142 71% 45% / 0.3)" },
    paused: { bg: "hsl(45 93% 55%)", ring: "hsl(45 93% 47% / 0.3)" },
    revoked: { bg: "hsl(0 84% 60%)", ring: "hsl(0 84% 60% / 0.3)" },
  };
  const c = colors[status] ?? colors.active;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
      style={{ color: c.bg }}>
      <span className="h-1.5 w-1.5 rounded-full"
        style={{ background: c.bg, boxShadow: `0 0 0 3px ${c.ring}` }} />
      {status}
    </span>
  );
}

function AppCard({ app }: { app: App }) {
  const blockPct = Math.round(app.blockRate * 100);
  const blockColor =
    blockPct >= 30 ? "hsl(0 84% 60%)" :
    blockPct >= 10 ? "hsl(28 91% 54%)" :
    "hsl(142 71% 50%)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="overflow-hidden hover:border-primary/40 transition-colors">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-base truncate">{app.name}</h3>
                {app.certificate && (
                  <Award className="h-3.5 w-3.5 text-primary flex-shrink-0" aria-label="Certified" />
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <StatusDot status={app.status} />
                {app.category && (
                  <span className="text-muted-foreground/70">· {app.category}</span>
                )}
              </div>
            </div>
            <Badge variant="outline" className="font-mono text-[10px] flex-shrink-0">
              #{app.id}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border/40">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Total</div>
              <div className="font-mono font-semibold text-base">{app.totalActions.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Blocked</div>
              <div className="font-mono font-semibold text-base flex items-center gap-1.5">
                <Ban className="h-3 w-3" style={{ color: blockColor }} />
                {app.blockedActions.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Block rate</div>
              <div className="font-mono font-semibold text-base" style={{ color: blockColor }}>
                {blockPct}%
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/40">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              <span>First seen {formatDate(app.firstSeenAt)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="h-3 w-3" />
              <span>Active {formatRelative(app.lastSeenAt)}</span>
            </div>
          </div>

          {app.certificate && (
            <Link
              href={`/verify/${app.certificate.uid}`}
              className="block text-xs text-center py-2 px-3 rounded-lg border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors font-medium"
            >
              <CheckCircle2 className="h-3 w-3 inline mr-1.5" />
              Certified · view badge
            </Link>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Apps() {
  const { data, isLoading, error } = useListApps();

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Boxes className="h-6 w-6 text-primary" />
            Apps
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Every app calling your firewall — auto-discovered from the <code className="font-mono text-xs">appName</code> field on each request
          </p>
        </div>
        {data?.apps && data.apps.length > 0 && (
          <Badge variant="outline" className="font-mono">{data.apps.length} app{data.apps.length === 1 ? "" : "s"}</Badge>
        )}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5 space-y-4">
                <Skeleton className="h-6 w-40" />
                <div className="grid grid-cols-3 gap-3">
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                </div>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {error && (
        <Card>
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive mb-2" />
            <p className="text-sm text-muted-foreground">Failed to load apps. Please refresh.</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && data?.apps && data.apps.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Boxes className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
            <h3 className="font-semibold text-lg mb-2">No apps yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              As soon as your first firewall call lands, the app behind it will show up here.
              Pass an <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-muted">appName</code>{" "}
              field with each request to identify your app.
            </p>
          </CardContent>
        </Card>
      )}

      {!isLoading && data?.apps && data.apps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.apps.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      )}
    </div>
  );
}
