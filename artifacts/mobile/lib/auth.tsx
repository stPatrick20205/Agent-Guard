import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import {
  setAuthTokenGetter,
  signup as signupRequest,
  login as loginRequest,
  getMe as getMeRequest,
  type AuthResponse,
  type User,
  type Workspace,
} from "@workspace/api-client-react";

const TOKEN_KEY = "agentguard.token";
const USER_KEY = "agentguard.user";
const WORKSPACE_KEY = "agentguard.workspace";

type AuthState = {
  ready: boolean;
  token: string | null;
  user: User | null;
  workspace: Workspace | null;
  newApiKey: string | null;
};

type AuthContextValue = AuthState & {
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signUp: (email: string, password: string) => Promise<AuthResponse>;
  signOut: () => Promise<void>;
  clearNewApiKey: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

let signOutOn401: (() => Promise<void>) | null = null;

/** Called by the API client error path; clears session on 401. */
export async function handleAuthFailure() {
  if (signOutOn401) await signOutOn401();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    ready: false,
    token: null,
    user: null,
    workspace: null,
    newApiKey: null,
  });
  const tokenRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  // Wire bearer token getter once
  useEffect(() => {
    setAuthTokenGetter(() => tokenRef.current);
    return () => setAuthTokenGetter(null);
  }, []);

  const clearSession = useCallback(async () => {
    tokenRef.current = null;
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(USER_KEY),
      AsyncStorage.removeItem(WORKSPACE_KEY),
    ]);
    queryClient.clear();
    setState({
      ready: true,
      token: null,
      user: null,
      workspace: null,
      newApiKey: null,
    });
  }, [queryClient]);

  // Register 401 handler
  useEffect(() => {
    signOutOn401 = clearSession;
    return () => {
      signOutOn401 = null;
    };
  }, [clearSession]);

  // Load persisted session and validate token via /auth/me
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [token, userJson, wsJson] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
          AsyncStorage.getItem(WORKSPACE_KEY),
        ]);
        tokenRef.current = token;

        if (!token) {
          if (!cancelled) setState((s) => ({ ...s, ready: true }));
          return;
        }

        // Optimistic hydrate from cache, then validate.
        if (!cancelled) {
          setState({
            ready: false,
            token,
            user: userJson ? (JSON.parse(userJson) as User) : null,
            workspace: wsJson ? (JSON.parse(wsJson) as Workspace) : null,
            newApiKey: null,
          });
        }

        try {
          const me = await getMeRequest();
          if (cancelled) return;
          await Promise.all([
            AsyncStorage.setItem(USER_KEY, JSON.stringify(me.user)),
            AsyncStorage.setItem(WORKSPACE_KEY, JSON.stringify(me.workspace)),
          ]);
          setState({
            ready: true,
            token,
            user: me.user,
            workspace: me.workspace,
            newApiKey: null,
          });
        } catch {
          // Token invalid/expired — clear and redirect to login
          if (!cancelled) await clearSession();
        }
      } catch {
        if (!cancelled) setState((s) => ({ ...s, ready: true }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const persist = useCallback(async (resp: AuthResponse) => {
    const token = resp.token ?? null;
    tokenRef.current = token;
    await Promise.all([
      token ? AsyncStorage.setItem(TOKEN_KEY, token) : AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(resp.user)),
      AsyncStorage.setItem(WORKSPACE_KEY, JSON.stringify(resp.workspace)),
    ]);
  }, []);

  const signIn = useCallback<AuthContextValue["signIn"]>(
    async (email, password) => {
      const resp = await loginRequest({ email, password });
      await persist(resp);
      setState({
        ready: true,
        token: resp.token ?? null,
        user: resp.user,
        workspace: resp.workspace,
        newApiKey: null,
      });
      queryClient.clear();
      return resp;
    },
    [persist, queryClient],
  );

  const signUp = useCallback<AuthContextValue["signUp"]>(
    async (email, password) => {
      const resp = await signupRequest({ email, password });
      await persist(resp);
      setState({
        ready: true,
        token: resp.token ?? null,
        user: resp.user,
        workspace: resp.workspace,
        newApiKey: resp.apiKey ?? null,
      });
      queryClient.clear();
      return resp;
    },
    [persist, queryClient],
  );

  const clearNewApiKey = useCallback(() => {
    setState((s) => ({ ...s, newApiKey: null }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, signIn, signUp, signOut: clearSession, clearNewApiKey }),
    [state, signIn, signUp, clearSession, clearNewApiKey],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
