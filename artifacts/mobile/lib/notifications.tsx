import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import {
  useGetLogs,
  getGetLogsQueryKey,
  type ActionLog,
} from "@workspace/api-client-react";

import { useAuth } from "@/lib/auth";

const STORAGE_KEY = "agentguard.lastSeenBlockedLogId";
const POLL_MS = 15_000;

let handlerConfigured = false;
function ensureNotificationHandler() {
  if (handlerConfigured) return;
  handlerConfigured = true;
  if (Platform.OS === "web") return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowAlert: true,
    }),
  });
}

let permissionRequested = false;
async function ensurePermission() {
  if (Platform.OS === "web" || permissionRequested) return;
  permissionRequested = true;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return;
    if (current.canAskAgain) {
      await Notifications.requestPermissionsAsync();
    }
  } catch {
    /* notifications are best-effort */
  }
}

export type NotificationsContextValue = {
  blockedLogs: ActionLog[];
  unreadCount: number;
  lastSeenId: number;
  hydrated: boolean;
  isLoading: boolean;
  markAllRead: () => Promise<void>;
  refetch: () => Promise<unknown>;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [lastSeenId, setLastSeenId] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted last-seen ID once on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled) return;
        if (raw) {
          const n = Number(raw);
          if (Number.isFinite(n)) setLastSeenId(n);
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    ensureNotificationHandler();
    void ensurePermission();
    return () => {
      cancelled = true;
    };
  }, []);

  const params = { decision: "block" as const, limit: 20 };
  const query = useGetLogs(params, {
    query: {
      queryKey: getGetLogsQueryKey(params),
      refetchInterval: POLL_MS,
      enabled: !!token,
    },
  });

  const blockedLogs = useMemo<ActionLog[]>(() => {
    const items = query.data?.logs ?? [];
    return [...items].sort((a, b) => b.id - a.id);
  }, [query.data]);

  const unreadCount = useMemo(() => {
    if (!hydrated) return 0;
    return blockedLogs.filter((l) => l.id > lastSeenId).length;
  }, [blockedLogs, hydrated, lastSeenId]);

  // Schedule local notifications for newly observed blocked logs (singleton, no dupes).
  const seenIdsRef = useRef<Set<number>>(new Set());
  const firstObservationRef = useRef(true);
  useEffect(() => {
    if (!hydrated) return;
    if (Platform.OS === "web") return;
    if (blockedLogs.length === 0) {
      // First "empty" observation still counts so we don't alert-storm later.
      if (firstObservationRef.current) firstObservationRef.current = false;
      return;
    }

    const isFirst = firstObservationRef.current;
    firstObservationRef.current = false;

    const fresh = blockedLogs.filter(
      (l) => !seenIdsRef.current.has(l.id) && l.id > lastSeenId,
    );
    for (const l of blockedLogs) seenIdsRef.current.add(l.id);

    if (isFirst) return; // Don't notify for backlog on first poll after launch.

    for (const log of fresh.slice(0, 3)) {
      const who = log.appName || log.agentId || "an agent";
      Notifications.scheduleNotificationAsync({
        content: {
          title: "AgentGuard blocked an action",
          body: `${who} • ${log.action}\n${log.reason ?? "Blocked by policy"}`,
          data: { logId: log.id },
        },
        trigger: null,
      }).catch(() => {});
    }
  }, [blockedLogs, hydrated, lastSeenId]);

  const markAllRead = useCallback(async () => {
    const top = blockedLogs[0]?.id ?? 0;
    if (top > lastSeenId) {
      setLastSeenId(top);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, String(top));
      } catch {
        /* ignore */
      }
    }
    if (Platform.OS !== "web") {
      Notifications.setBadgeCountAsync(0).catch(() => {});
    }
  }, [blockedLogs, lastSeenId]);

  const value = useMemo<NotificationsContextValue>(
    () => ({
      blockedLogs,
      unreadCount,
      lastSeenId,
      hydrated,
      isLoading: query.isLoading,
      markAllRead,
      refetch: query.refetch,
    }),
    [blockedLogs, unreadCount, lastSeenId, hydrated, query.isLoading, query.refetch, markAllRead],
  );

  return (
    <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
  );
}

export function useBlockedNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useBlockedNotifications must be used inside <NotificationsProvider>");
  }
  return ctx;
}
