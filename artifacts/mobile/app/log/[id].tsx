import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetLogById,
  useExplainLog,
  getGetLogByIdQueryKey,
} from "@workspace/api-client-react";

import { useColors } from "@/hooks/useColors";
import { Badge } from "@/components/Badge";
import { formatRelative } from "@/lib/format";

export default function LogDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const logId = Number(id);

  const log = useGetLogById(logId, {
    query: {
      queryKey: getGetLogByIdQueryKey(logId),
      enabled: Number.isFinite(logId),
    },
  });
  const explain = useExplainLog();

  const data = log.data;
  const explanation = explain.data?.riskExplanation ?? data?.aiRiskExplanation ?? null;
  const fix = explain.data?.suggestedFix ?? data?.aiSuggestedFix ?? null;

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 16;

  if (log.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (log.error || !data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background, padding: 24 }]}>
        <Feather name="alert-circle" size={22} color={colors.destructive} />
        <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium", marginTop: 8 }}>
          Could not load this log.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: bottomPad,
        gap: 16,
      }}
    >
      <View style={{ gap: 8 }}>
        <Text
          style={{
            color: colors.foreground,
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            letterSpacing: -0.4,
          }}
        >
          {data.action}
        </Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 12 }}>
          {formatRelative(data.createdAt)}
        </Text>
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
          <Badge label={data.decision} tone={data.decision} />
          <Badge label={data.riskLevel} tone={data.riskLevel} />
          {data.promptInjectionDetected ? (
            <Badge label="injection detected" tone="critical" />
          ) : null}
        </View>
      </View>

      <Card title="Reason">
        <Text style={{ color: colors.foreground, fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 21 }}>
          {data.reason}
        </Text>
      </Card>

      <Card title="Context">
        <KV label="App" value={data.appName ?? "—"} />
        <KV label="Agent" value={data.agentId ?? "—"} />
        <KV label="App user" value={data.appUserId ?? "—"} />
      </Card>

      <Card title="AI risk analysis">
        {explanation ? (
          <View style={{ gap: 12 }}>
            <View style={{ gap: 6 }}>
              <SmallLabel>Why it's risky</SmallLabel>
              <Text style={{ color: colors.foreground, fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 21 }}>
                {explanation}
              </Text>
            </View>
            {fix ? (
              <View style={{ gap: 6 }}>
                <SmallLabel>Suggested fix</SmallLabel>
                <Text style={{ color: colors.foreground, fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 21 }}>
                  {fix}
                </Text>
              </View>
            ) : null}
          </View>
        ) : (
          <Pressable
            onPress={() => explain.mutate({ id: logId })}
            disabled={explain.isPending}
            style={({ pressed }) => [
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                backgroundColor: `${colors.accent}22`,
                borderColor: `${colors.accent}55`,
                borderWidth: 1,
                borderRadius: colors.radius - 2,
                padding: 12,
                opacity: pressed || explain.isPending ? 0.7 : 1,
              },
            ]}
          >
            {explain.isPending ? (
              <ActivityIndicator color={colors.accent} size="small" />
            ) : (
              <Feather name="zap" size={14} color={colors.accent} />
            )}
            <Text style={{ color: colors.accent, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>
              {explain.isPending ? "Analyzing…" : "Explain risk with AI"}
            </Text>
          </Pressable>
        )}
      </Card>
    </ScrollView>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: colors.radius,
        padding: 14,
        gap: 10,
      }}
    >
      <SmallLabel>{title}</SmallLabel>
      {children}
    </View>
  );
}

function SmallLabel({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <Text
      style={{
        color: colors.mutedForeground,
        fontFamily: "Inter_600SemiBold",
        fontSize: 11,
        letterSpacing: 0.5,
        textTransform: "uppercase",
      }}
    >
      {children}
    </Text>
  );
}

function KV({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 4 }}>
      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}>
        {label}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          color: colors.foreground,
          fontFamily: "Inter_500Medium",
          fontSize: 13,
          flexShrink: 1,
          textAlign: "right",
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
