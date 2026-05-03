import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { ActionLog } from "@workspace/api-client-react";

/**
 * Subscribe to /api/logs/stream via SSE and merge new logs into the
 * react-query cache for `/api/stats` (recentActivity) and `/api/logs`
 * so the dashboard live feed updates in real time.
 *
 * Auto-reconnects on close (browser EventSource behavior + fallback timer).
 */
export function useLogStream(opts?: { enabled?: boolean }) {
  const enabled = opts?.enabled ?? true;
  const qc = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined" || typeof EventSource === "undefined") return;

    const url = `${import.meta.env.BASE_URL}api/logs/stream`.replace(/([^:]\/)\/+/g, "$1");
    let es: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let closed = false;

    const connect = () => {
      if (closed) return;
      es = new EventSource(url, { withCredentials: true });

      es.addEventListener("log", (ev: MessageEvent) => {
        try {
          const log = JSON.parse(ev.data) as ActionLog;
          // Optimistically prepend into cached stats.recentActivity
          qc.setQueriesData<{ recentActivity?: ActionLog[] } | undefined>(
            { queryKey: ["/api/stats"] },
            (prev) => {
              if (!prev) return prev;
              const existing = prev.recentActivity ?? [];
              if (existing.some((l) => l.id === log.id)) return prev;
              return {
                ...prev,
                recentActivity: [log, ...existing].slice(0, 50),
              };
            },
          );
          // Also refresh the heavy stats numbers in the background (debounced by react-query)
          qc.invalidateQueries({ queryKey: ["/api/stats"], refetchType: "none" });
          qc.invalidateQueries({ queryKey: ["/api/logs"], refetchType: "none" });
        } catch {
          /* ignore malformed events */
        }
      });

      es.addEventListener("error", () => {
        es?.close();
        es = null;
        if (closed) return;
        // Reconnect after a short backoff
        reconnectTimer = setTimeout(connect, 3000);
      });
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      es?.close();
    };
  }, [enabled, qc]);
}
