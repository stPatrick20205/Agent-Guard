import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetStats,
  useGetAiSummary,
  getGetStatsQueryKey,
  getGetAiSummaryQueryKey,
  type ActionLog,
} from "@workspace/api-client-react";

import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/Badge";
import { NotificationBell } from "@/components/NotificationBell";
import { formatRelative } from "@/lib/format";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { workspace } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const stats = useGetStats({
    query: { queryKey: getGetStatsQueryKey(), refetchInterval: 15_000 },
  });
  const ai = useGetAiSummary({
    query: { queryKey: getGetAiSummaryQueryKey(), staleTime: 60_000 },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([stats.refetch(), ai.refetch()]);
    setRefreshing(false);
  }, [stats, ai]);

  const data = stats.data;
  const recent = data?.recentActivity?.slice(0, 5) ?? [];

  const topPad =
    insets.top +
    (Platform.OS === "web" ? 67 : 12);
  const bottomPad = (Platform.OS === "web" ? 84 + 34 : insets.bottom + 96);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: topPad,
        paddingBottom: bottomPad,
        paddingHorizontal: 16,
        gap: 18,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.headerRow}>
        <View style={{ gap: 4, flex: 1 }}>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {workspace?.name ?? "Workspace"}
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>
            AgentGuard
          </Text>
        </View>
        <NotificationBell />
      </View>

      {stats.isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : stats.error ? (
        <ErrorBanner
          message="Could not load stats"
          onRetry={() => stats.refetch()}
        />
      ) : (
        <>
          <View style={styles.grid}>
            <StatCard
              label="Requests"
              value={data?.total ?? 0}
              icon="activity"
              tint={colors.accent}
            />
            <StatCard
              label="Allowed"
              value={data?.allowed ?? 0}
              icon="check-circle"
              tint="#22c55e"
            />
          </View>
          <View style={styles.grid}>
            <StatCard
              label="Blocked"
              value={data?.blocked ?? 0}
              icon="shield-off"
              tint="#ef4444"
            />
            <StatCard
              label="Review"
              value={data?.review ?? 0}
              icon="alert-triangle"
              tint="#f59e0b"
            />
          </View>
          <View style={styles.grid}>
            <StatCard
              label="Injections"
              value={data?.promptInjectionWarnings ?? 0}
              icon="zap"
              tint={colors.primary}
            />
            <StatCard
              label="Avg Latency"
              value={data?.avgLatency ?? 0}
              icon="clock"
              tint={colors.accent}
            />
          </View>
        </>
      )}

      <View
        style={[
          styles.aiCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        <View style={styles.aiHeader}>
          <View
            style={[
              styles.aiBadge,
              { backgroundColor: `${colors.accent}22` },
            ]}
          >
            <Feather name="zap" size={12} color={colors.accent} />
          </View>
          <Text style={[styles.aiLabel, { color: colors.mutedForeground }]}>
            AI Summary
          </Text>
        </View>
        <Text style={[styles.aiText, { color: colors.foreground }]}>
          {ai.isLoading
            ? "Analyzing recent activity…"
            : ai.data?.summary ??
              "No activity yet — once your agents start sending requests, you'll see a summary here."}
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        <View style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Recent activity
          </Text>
          <Pressable onPress={() => router.push("/logs")}>
            <Text style={[styles.link, { color: colors.primary }]}>See all</Text>
          </Pressable>
        </View>

        {recent.length === 0 ? (
          <View
            style={[
              styles.empty,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name="inbox" size={20} color={colors.mutedForeground} />
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>
              No recent activity
            </Text>
          </View>
        ) : (
          recent.map((log) => (
            <RecentRow key={log.id} log={log} />
          ))
        )}
      </View>
    </ScrollView>
  );
}

function RecentRow({ log }: { log: ActionLog }) {
  const colors = useColors();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/log/${log.id}`)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 6 }}>
        <Text
          numberOfLines={1}
          style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}
        >
          {log.action}
        </Text>
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          <Badge label={log.decision} tone={log.decision} small />
          <Badge label={log.riskLevel} tone={log.riskLevel} small />
          {log.promptInjectionDetected ? (
            <Badge label="injection" tone="critical" small />
          ) : null}
        </View>
      </View>
      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 11 }}>
        {formatRelative(log.createdAt)}
      </Text>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.empty,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <Feather name="alert-circle" size={20} color={colors.destructive} />
      <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium" }}>
        {message}
      </Text>
      <Pressable onPress={onRetry}>
        <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
          Retry
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  greeting: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
    letterSpacing: -0.6,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
  },
  loading: {
    paddingVertical: 40,
    alignItems: "center",
  },
  aiCard: {
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aiBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  aiLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  aiText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  link: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderWidth: 1,
  },
  empty: {
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
});
