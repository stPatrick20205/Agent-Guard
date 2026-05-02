import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

type Tone = "allow" | "block" | "review" | "low" | "medium" | "high" | "critical" | "neutral";

const TONE_MAP: Record<
  Tone,
  { bg: string; fg: string }
> = {
  allow: { bg: "rgba(34,197,94,0.15)", fg: "#22c55e" },
  block: { bg: "rgba(239,68,68,0.15)", fg: "#ef4444" },
  review: { bg: "rgba(245,158,11,0.15)", fg: "#f59e0b" },
  low: { bg: "rgba(34,197,94,0.15)", fg: "#22c55e" },
  medium: { bg: "rgba(245,158,11,0.15)", fg: "#f59e0b" },
  high: { bg: "rgba(245,130,31,0.18)", fg: "#f5821f" },
  critical: { bg: "rgba(239,68,68,0.18)", fg: "#ef4444" },
  neutral: { bg: "rgba(126,87,216,0.15)", fg: "#a78bf0" },
};

export function Badge({
  label,
  tone = "neutral",
  small = false,
}: {
  label: string;
  tone?: Tone;
  small?: boolean;
}) {
  const colors = useColors();
  const t = TONE_MAP[tone];
  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: t.bg,
          borderRadius: colors.radius - 4,
          paddingVertical: small ? 2 : 4,
          paddingHorizontal: small ? 6 : 8,
        },
      ]}
    >
      <Text
        style={{
          color: t.fg,
          fontFamily: "Inter_600SemiBold",
          fontSize: small ? 10 : 11,
          letterSpacing: 0.4,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
  },
});
