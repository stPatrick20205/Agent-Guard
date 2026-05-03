import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryCache, MutationCache } from "@tanstack/react-query";
import { setBaseUrl } from "@workspace/api-client-react";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider, useAuth, handleAuthFailure } from "@/lib/auth";
import { NotificationsProvider } from "@/lib/notifications";
import colors from "@/constants/colors";

SplashScreen.preventAutoHideAsync();

// Configure base URL once at module load (Expo bundles run outside the proxy).
const domain = process.env.EXPO_PUBLIC_DOMAIN;
if (domain) {
  setBaseUrl(`https://${domain}`);
}

function isUnauthorized(err: unknown): boolean {
  const status = (err as { status?: number; response?: { status?: number } })
    ?.status ?? (err as { response?: { status?: number } })?.response?.status;
  return status === 401;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, err) => !isUnauthorized(err) && count < 1,
      staleTime: 10_000,
    },
  },
  queryCache: new QueryCache({
    onError: (err) => {
      if (isUnauthorized(err)) void handleAuthFailure();
    },
  }),
  mutationCache: new MutationCache({
    onError: (err) => {
      if (isUnauthorized(err)) void handleAuthFailure();
    },
  }),
});

const navigationTheme = {
  background: colors.dark.background,
  card: colors.dark.background,
  text: colors.dark.foreground,
  border: colors.dark.border,
  primary: colors.dark.primary,
};

function AuthGate() {
  const { ready, token } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const seg0 = segments[0];
    const onLogin = seg0 === "login";
    if (!token && !onLogin) {
      router.replace("/login");
    } else if (token && onLogin) {
      router.replace("/");
    }
  }, [ready, token, segments, router]);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: navigationTheme.background,
        }}
      >
        <ActivityIndicator color={navigationTheme.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerStyle: { backgroundColor: navigationTheme.background },
        headerTintColor: navigationTheme.text,
        headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
        contentStyle: { backgroundColor: navigationTheme.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="login"
        options={{ headerShown: false, animation: "fade" }}
      />
      <Stack.Screen
        name="log/[id]"
        options={{ title: "Action Log", presentation: "card" }}
      />
      <Stack.Screen
        name="notifications"
        options={{ title: "Notifications", presentation: "card" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <NotificationsProvider>
              <GestureHandlerRootView style={{ flex: 1, backgroundColor: navigationTheme.background }}>
                <KeyboardProvider>
                  <StatusBar style="light" />
                  <AuthGate />
                </KeyboardProvider>
              </GestureHandlerRootView>
            </NotificationsProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
