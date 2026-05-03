import React, { useEffect } from "react";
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
import type { ActionLog } from "@workspace/api-client-react";

import { useColors } from "@/hooks/useColors";
import { useBlockedNotifications } from "@/lib/notifications";
import { Badge } from "@/components/Badge";
import { formatRelative } from "@/lib/format";

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    blockedLogs,
    unreadCount,
    lastSeenId,
    markAllRead,
    refetch,
    isLoading,
  } = useBlockedNotifications();

  // Mark everything as seen as soon as the screen has fresh data.
  // Using `markAllRead` directly (not a stale snapshot) so it reads current logs.
  useEffect(() => {
    if (!isLoading) {
      void markAllRead();
    }
  }, [isLoading, markAllRead]);

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 16;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: bottomPad,
        gap: 14,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <View style={{ gap: 6 }}>
        <Text style={[styles.kicker, { color: colors.mutedForeground }]}>
          {unreadCount > 0
            ? `${unreadCount} new ${unreadCount === 1 ? "alert" : "alerts"}`
            : "All caught up"}
        </Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Blocked activity
        </Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13 }}>
          Tap any alert to see what was blocked, who triggered it, and how to fix it.
        </Text>
      </View>

      {isLoading && blockedLogs.length === 0 ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : blockedLogs.length === 0 ? (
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
          <Feather name="shield" size={22} color={colors.mutedForeground} />
          <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 15 }}>
            No blocked actions yet
          </Text>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              textAlign: "center",
              maxWidth: 280,
            }}
          >
            When AgentGuard blocks something, it will show up here and on your phone as a push alert.
          </Text>
        </View>
      ) : (
        blockedLogs.map((log) => (
          <NotificationRow
            key={log.id}
            log={log}
            isUnread={log.id > lastSeenId}
            onPress={() => router.push(`/log/${log.id}`)}
          />
        ))
      )}
    </ScrollView>
  );
}

function NotificationRow({
  log,
  isUnread,
  onPress,
}: {
  log: ActionLog;
  isUnread: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const who = log.appName || log.agentId || log.appUserId || "Unknown agent";
  const fixHint = log.aiSuggestedFix?.trim();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: isUnread ? `${colors.destructive}66` : colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <View style={styles.rowHead}>
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: `${colors.destructive}1f` },
          ]}
        >
          <Feather name="shield-off" size={16} color={colors.destructive} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text
              numberOfLines={1}
              style={{
                color: colors.foreground,
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
                flex: 1,
              }}
            >
              {log.action}
            </Text>
            {isUnread ? (
              <View style={[styles.dot, { backgroundColor: colors.destructive }]} />
            ) : null}
          </View>
          <Text
            style={{
              color: colors.mutedForeground,
              fontFamily: "Inter_500Medium",
              fontSize: 12,
            }}
          >
            {who} • {formatRelative(log.createdAt)}
          </Text>
        </View>
      </View>

      <Text
        numberOfLines={2}
        style={{
          color: colors.foreground,
          fontFamily: "Inter_400Regular",
          fontSize: 13,
          lineHeight: 19,
        }}
      >
        {log.reason ?? "Blocked by policy"}
      </Text>

      {fixHint ? (
        <View
          style={[
            styles.fix,
            {
              backgroundColor: `${colors.accent}12`,
              borderColor: `${colors.accent}40`,
              borderRadius: colors.radius - 2,
            },
          ]}
        >
          <Feather name="zap" size={12} color={colors.accent} />
          <Text
            numberOfLines={2}
            style={{
              color: colors.foreground,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              lineHeight: 17,
              flex: 1,
            }}
          >
            <Text style={{ color: colors.accent, fontFamily: "Inter_600SemiBold" }}>
              Suggested fix · {""}
            </Text>
            {fixHint}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
        <Badge label={log.decision} tone={log.decision} small />
        <Badge label={log.riskLevel} tone={log.riskLevel} small />
        {log.promptInjectionDetected ? (
          <Badge label="injection" tone="critical" small />
        ) : null}
      </View>

      <View style={styles.cta}>
        <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>
          See details & fix
        </Text>
        <Feather name="chevron-right" size={16} color={colors.primary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kicker: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -0.5,
  },
  loading: {
    paddingVertical: 40,
    alignItems: "center",
  },
  empty: {
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  row: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  rowHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  fix: {
    flexDirection: "row",
    gap: 8,
    padding: 10,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 2,
  },
});
