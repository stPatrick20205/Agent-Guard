import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetSettings,
  useUpdateSettings,
  useGetRules,
  useUpdateRules,
  useGetApiKey,
  useRegenerateApiKey,
  getGetRulesQueryKey,
  getGetSettingsQueryKey,
  getGetApiKeyQueryKey,
  type Rules,
} from "@workspace/api-client-react";

import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";

type RuleKey =
  | "blockUnknownDomains"
  | "blockBulkActions"
  | "blockCrossUserAccess"
  | "requireReviewHighRisk"
  | "detectPromptInjection"
  | "rateLimitActions"
  | "blockSensitiveExfiltration";

const RULE_LABELS: { key: RuleKey; label: string; help: string }[] = [
  { key: "detectPromptInjection", label: "Prompt injection", help: "Scan inputs for jailbreak / injection attempts." },
  { key: "blockUnknownDomains", label: "Unknown domains", help: "Block requests to domains not on the allowlist." },
  { key: "blockBulkActions", label: "Bulk actions", help: "Require review for unusually large batches." },
  { key: "blockCrossUserAccess", label: "Cross-user access", help: "Block agents from touching another user's data." },
  { key: "requireReviewHighRisk", label: "Review high risk", help: "Send high/critical risk actions to review." },
  { key: "rateLimitActions", label: "Rate limiting", help: "Throttle agents that burst above safe limits." },
  { key: "blockSensitiveExfiltration", label: "Sensitive exfiltration", help: "Block leaks of secrets, PII, or credentials." },
];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user, workspace, signOut, newApiKey, clearNewApiKey } = useAuth();

  const settings = useGetSettings();
  const rules = useGetRules();
  const apiKeyInfo = useGetApiKey();

  const updateRules = useUpdateRules();
  const updateSettings = useUpdateSettings();
  const regenKey = useRegenerateApiKey();

  const [revealedKey, setRevealedKey] = useState<string | null>(newApiKey);
  const [pendingRule, setPendingRule] = useState<RuleKey | null>(null);

  const onToggleRule = useCallback(
    (key: RuleKey, value: boolean) => {
      if (!rules.data) return;
      const next: Rules = { ...rules.data, [key]: value };
      // Optimistic
      queryClient.setQueryData(getGetRulesQueryKey(), next);
      setPendingRule(key);
      if (Platform.OS !== "web") {
        Haptics.selectionAsync().catch(() => {});
      }
      updateRules.mutate(
        { data: { [key]: value } },
        {
          onSettled: () => setPendingRule(null),
          onError: () => {
            queryClient.setQueryData(getGetRulesQueryKey(), rules.data);
          },
          onSuccess: (data) => {
            queryClient.setQueryData(getGetRulesQueryKey(), data);
          },
        },
      );
    },
    [rules.data, updateRules, queryClient],
  );

  const onToggleAlerts = useCallback(
    (value: boolean) => {
      if (!settings.data) return;
      updateSettings.mutate(
        { data: { emailAlertsEnabled: value } },
        {
          onSuccess: (data) => {
            queryClient.setQueryData(getGetSettingsQueryKey(), data);
          },
        },
      );
    },
    [settings.data, updateSettings, queryClient],
  );

  const onToggleFailOpen = useCallback(
    (value: boolean) => {
      if (!settings.data) return;
      updateSettings.mutate(
        { data: { failOpenOnError: value } },
        {
          onSuccess: (data) => {
            queryClient.setQueryData(getGetSettingsQueryKey(), data);
          },
        },
      );
    },
    [settings.data, updateSettings, queryClient],
  );

  const onCopy = useCallback(async (value: string) => {
    await Clipboard.setStringAsync(value);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, []);

  const onRegenerate = useCallback(() => {
    const run = () => {
      regenKey.mutate(undefined, {
        onSuccess: (data) => {
          setRevealedKey(data.fullKey);
          clearNewApiKey();
          queryClient.setQueryData(getGetApiKeyQueryKey(), data.apiKey);
          queryClient.invalidateQueries({ queryKey: getGetApiKeyQueryKey() });
        },
      });
    };
    if (Platform.OS === "web") {
      run();
    } else {
      Alert.alert(
        "Regenerate API key?",
        "Your current key will stop working immediately. You'll need to update any agents using it.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Regenerate", style: "destructive", onPress: run },
        ],
      );
    }
  }, [regenKey, queryClient, clearNewApiKey]);

  const onSignOut = useCallback(() => {
    const run = () => {
      signOut();
    };
    if (Platform.OS === "web") {
      run();
    } else {
      Alert.alert("Sign out?", undefined, [
        { text: "Cancel", style: "cancel" },
        { text: "Sign out", style: "destructive", onPress: run },
      ]);
    }
  }, [signOut]);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 12);
  const bottomPad = Platform.OS === "web" ? 84 + 34 : insets.bottom + 96;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: topPad,
        paddingHorizontal: 16,
        paddingBottom: bottomPad,
        gap: 18,
      }}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>

      {/* Account */}
      <Section title="Account">
        <Row label="Email" value={user?.email ?? "—"} />
        <Divider />
        <Row label="Workspace" value={workspace?.name ?? "—"} />
        {settings.data?.appName ? (
          <>
            <Divider />
            <Row label="App" value={settings.data.appName} />
          </>
        ) : null}
      </Section>

      {/* API Key */}
      <Section title="API Key">
        {revealedKey ? (
          <View style={{ gap: 10 }}>
            <View
              style={{
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: colors.radius - 2,
                padding: 12,
              }}
            >
              <Text
                selectable
                style={{
                  color: colors.primary,
                  fontFamily: Platform.select({
                    ios: "Menlo",
                    android: "monospace",
                    default: "monospace",
                  }),
                  fontSize: 12,
                }}
              >
                {revealedKey}
              </Text>
            </View>
            <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>
              Copy this now — it won't be shown again.
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <ActionButton
                label="Copy"
                icon="copy"
                onPress={() => onCopy(revealedKey)}
              />
              <ActionButton
                label="Done"
                icon="check"
                primary
                onPress={() => setRevealedKey(null)}
              />
            </View>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <Row
              label="Preview"
              value={apiKeyInfo.data?.keyPreview ?? "—"}
              mono
            />
            <ActionButton
              label="Regenerate key"
              icon="refresh-cw"
              onPress={onRegenerate}
              loading={regenKey.isPending}
              destructive
            />
          </View>
        )}
      </Section>

      {/* Security rules */}
      <Section title="Security rules">
        {rules.isLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          RULE_LABELS.map((r, i) => (
            <View key={r.key}>
              {i > 0 ? <Divider /> : null}
              <View style={styles.toggleRow}>
                <View style={{ flex: 1, gap: 2, paddingRight: 12 }}>
                  <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
                    {r.label}
                  </Text>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17 }}>
                    {r.help}
                  </Text>
                </View>
                <Switch
                  value={Boolean(rules.data?.[r.key])}
                  onValueChange={(v) => onToggleRule(r.key, v)}
                  disabled={pendingRule === r.key}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor="#ffffff"
                />
              </View>
            </View>
          ))
        )}
      </Section>

      {/* Notifications & failure mode */}
      <Section title="Workspace">
        <View style={styles.toggleRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
              Email alerts
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>
              Notify on critical blocks.
            </Text>
          </View>
          <Switch
            value={Boolean(settings.data?.emailAlertsEnabled)}
            onValueChange={onToggleAlerts}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#ffffff"
          />
        </View>
        <Divider />
        <View style={styles.toggleRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
              Fail open on error
            </Text>
            <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>
              If AgentGuard is unreachable, allow requests through.
            </Text>
          </View>
          <Switch
            value={Boolean(settings.data?.failOpenOnError)}
            onValueChange={onToggleFailOpen}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#ffffff"
          />
        </View>
      </Section>

      <Pressable
        onPress={onSignOut}
        style={({ pressed }) => [
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: colors.radius,
            padding: 14,
            alignItems: "center",
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <Text style={{ color: colors.destructive, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
          Sign out
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ gap: 8 }}>
      <Text
        style={{
          color: colors.mutedForeground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 11,
          letterSpacing: 0.5,
          textTransform: "uppercase",
          paddingHorizontal: 4,
        }}
      >
        {title}
      </Text>
      <View
        style={{
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: colors.radius,
          padding: 14,
          gap: 0,
        }}
      >
        {children}
      </View>
    </View>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6, gap: 12 }}>
      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}>{label}</Text>
      <Text
        numberOfLines={1}
        style={{
          color: colors.foreground,
          fontFamily: mono
            ? Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" })
            : "Inter_500Medium",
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

function Divider() {
  const colors = useColors();
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />;
}

function ActionButton({
  label,
  icon,
  onPress,
  loading,
  primary,
  destructive,
}: {
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  onPress: () => void;
  loading?: boolean;
  primary?: boolean;
  destructive?: boolean;
}) {
  const colors = useColors();
  const bg = primary ? colors.primary : colors.background;
  const fg = primary
    ? colors.primaryForeground
    : destructive
      ? colors.destructive
      : colors.foreground;
  const border = primary ? colors.primary : destructive ? colors.destructive : colors.border;
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        {
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: 1,
          borderRadius: colors.radius - 2,
          paddingVertical: 10,
          opacity: pressed || loading ? 0.7 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <Feather name={icon} size={14} color={fg} />
      )}
      <Text style={{ color: fg, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
});
