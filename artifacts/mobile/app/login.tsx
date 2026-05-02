import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    if (!email.trim() || password.length < 8) {
      setError("Enter a valid email and a password of 8+ characters.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
      }
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : "Something went wrong. Try again.";
      // Many API errors come back as JSON {error}, the fetch wrapper throws Error with message body
      setError(msg.length > 200 ? "Authentication failed." : msg);
    } finally {
      setBusy(false);
    }
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 24);
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom + 16;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={{
          flex: 1,
          paddingHorizontal: 24,
          paddingTop: topPad,
          paddingBottom: bottomPad,
          justifyContent: "center",
          gap: 28,
        }}
      >
        <View style={{ alignItems: "center", gap: 14 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: `${colors.primary}1A`,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: `${colors.primary}55`,
            }}
          >
            <Feather name="shield" size={28} color={colors.primary} />
          </View>
          <View style={{ alignItems: "center", gap: 4 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              AgentGuard
            </Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}>
              Safety layer for AI agents
            </Text>
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
            secureTextEntry
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {error ? (
            <View
              style={{
                backgroundColor: `${colors.destructive}1A`,
                borderColor: `${colors.destructive}55`,
                borderWidth: 1,
                borderRadius: colors.radius - 2,
                padding: 10,
              }}
            >
              <Text style={{ color: colors.destructive, fontFamily: "Inter_500Medium", fontSize: 12 }}>
                {error}
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={submit}
            disabled={busy}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                borderRadius: colors.radius,
                padding: 14,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
                opacity: pressed || busy ? 0.85 : 1,
              },
            ]}
          >
            {busy ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <>
                <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_700Bold", fontSize: 15 }}>
                  {mode === "login" ? "Sign in" : "Create account"}
                </Text>
                <Feather name="arrow-right" size={16} color={colors.primaryForeground} />
              </>
            )}
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError(null);
          }}
          style={{ alignItems: "center" }}
        >
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}>
            {mode === "login"
              ? "New to AgentGuard? "
              : "Already have an account? "}
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
              {mode === "login" ? "Create one" : "Sign in"}
            </Text>
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text
        style={{
          color: colors.mutedForeground,
          fontFamily: "Inter_600SemiBold",
          fontSize: 11,
          letterSpacing: 0.5,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
      <TextInput
        {...props}
        placeholderTextColor={colors.mutedForeground}
        style={{
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: colors.radius - 2,
          paddingHorizontal: 12,
          paddingVertical: Platform.OS === "ios" ? 14 : 10,
          color: colors.foreground,
          fontFamily: "Inter_500Medium",
          fontSize: 15,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
    letterSpacing: -0.6,
  },
});
