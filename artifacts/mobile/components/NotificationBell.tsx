import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useBlockedNotifications } from "@/lib/notifications";

export function NotificationBell() {
  const colors = useColors();
  const router = useRouter();
  const { unreadCount } = useBlockedNotifications();
  const hasUnread = unreadCount > 0;

  return (
    <Pressable
      onPress={() => router.push("/notifications")}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={
        hasUnread
          ? `Notifications, ${unreadCount} unread blocked actions`
          : "Notifications"
      }
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: colors.card,
          borderColor: hasUnread ? `${colors.destructive}66` : colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Feather
        name="bell"
        size={18}
        color={hasUnread ? colors.destructive : colors.foreground}
      />
      {hasUnread ? (
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.destructive, borderColor: colors.background },
          ]}
        >
          <Text style={styles.badgeText} numberOfLines={1}>
            {unreadCount > 9 ? "9+" : String(unreadCount)}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    lineHeight: 12,
  },
});
