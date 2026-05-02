import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetLogs,
  getGetLogsQueryKey,
  type ActionLog,
} from "@workspace/api-client-react";

import { useColors } from "@/hooks/useColors";
import { Badge } from "@/components/Badge";
import { formatRelative } from "@/lib/format";

type Filter = "all" | "allow" | "block" | "review";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "allow", label: "Allowed" },
  { id: "block", label: "Blocked" },
  { id: "review", label: "Review" },
];

export default function LogsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [refreshing, setRefreshing] = useState(false);

  const params = useMemo(
    () => (filter === "all" ? { limit: 100 } : { limit: 100, decision: filter }),
    [filter],
  );

  const query = useGetLogs(params, {
    query: { queryKey: getGetLogsQueryKey(params), refetchInterval: 15_000 },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await query.refetch();
    setRefreshing(false);
  }, [query]);

  const logs = query.data?.logs ?? [];
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 8);
  const bottomPad = Platform.OS === "web" ? 84 + 34 : insets.bottom + 96;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{
          paddingTop: topPad,
          paddingHorizontal: 16,
          paddingBottom: 8,
          gap: 12,
        }}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Logs</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {FILTERS.map((f) => {
            const active = f.id === filter;
            return (
              <Pressable
                key={f.id}
                onPress={() => setFilter(f.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                    borderRadius: colors.radius - 2,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? colors.primaryForeground : colors.foreground,
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 12,
                  }}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {query.isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList<ActionLog>
          data={logs}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: bottomPad,
            paddingTop: 4,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          scrollEnabled={logs.length > 0}
          ListEmptyComponent={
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
              <Feather name="inbox" size={22} color={colors.mutedForeground} />
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  textAlign: "center",
                }}
              >
                No logs match this filter yet.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/log/${item.id}`)}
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
              <View style={{ flex: 1, gap: 8 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: colors.foreground,
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 14,
                      flex: 1,
                    }}
                  >
                    {item.action}
                  </Text>
                  <Text
                    style={{
                      color: colors.mutedForeground,
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                    }}
                  >
                    {formatRelative(item.createdAt)}
                  </Text>
                </View>
                <Text
                  numberOfLines={2}
                  style={{
                    color: colors.mutedForeground,
                    fontFamily: "Inter_400Regular",
                    fontSize: 12,
                    lineHeight: 17,
                  }}
                >
                  {item.reason}
                </Text>
                <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
                  <Badge label={item.decision} tone={item.decision} small />
                  <Badge label={item.riskLevel} tone={item.riskLevel} small />
                  {item.promptInjectionDetected ? (
                    <Badge label="injection" tone="critical" small />
                  ) : null}
                  {item.appName ? (
                    <Badge label={item.appName} tone="neutral" small />
                  ) : null}
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    padding: 14,
    borderWidth: 1,
  },
  empty: {
    marginTop: 40,
    padding: 28,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
});
