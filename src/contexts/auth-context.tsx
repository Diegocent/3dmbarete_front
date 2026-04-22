import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { SessionUser } from "@/lib/session-user";
import { apiUrl, getStoredToken, setStoredToken } from "@/lib/api";

type Status = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: SessionUser | null;
  status: Status;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  /** Login API: guarda JWT y actualiza usuario. */
  signInWithPassword: (email: string, password: string) => Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }>;
  /** Tras login exitoso (admin validado). */
  completeSession: (token: string, user: SessionUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  const refresh = useCallback(async () => {
    try {
      const t = getStoredToken();
      if (!t) {
        setUser(null);
        setStatus("unauthenticated");
        return;
      }
      const r = await fetch(apiUrl("/api/auth/session"), {
        headers: { Authorization: `Bearer ${t}` },
        cache: "no-store",
      });
      const data = (await r.json()) as { user: SessionUser | null };
      if (data.user) {
        setUser(data.user);
        setStatus("authenticated");
      } else {
        setStoredToken(null);
        setUser(null);
        setStatus("unauthenticated");
      }
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    try {
      const t = getStoredToken();
      if (t) {
        await fetch(apiUrl("/api/auth/logout"), {
          method: "POST",
          headers: { Authorization: `Bearer ${t}` },
        });
      }
    } finally {
      setStoredToken(null);
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  const completeSession = useCallback((token: string, u: SessionUser) => {
    setStoredToken(token);
    setUser(u);
    setStatus("authenticated");
  }, []);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      const res = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        user?: SessionUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false as const, error: data.error ?? "Credenciales incorrectas" };
      }
      setStoredToken(data.token);
      setUser(data.user);
      setStatus("authenticated");
      return { ok: true as const, user: data.user };
    },
    [],
  );

  const value = useMemo(
    () => ({
      user,
      status,
      refresh,
      signOut,
      signInWithPassword,
      completeSession,
    }),
    [user, status, refresh, signOut, signInWithPassword, completeSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
