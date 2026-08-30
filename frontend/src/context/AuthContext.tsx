"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import * as api from "@/lib/api";
import {
  clearAuth,
  getStoredUser,
  getToken,
  hasRole,
  ROLES,
  saveAuth,
} from "@/lib/auth-storage";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isStudent: boolean;
  isInstructor: boolean;
  isContentManager: boolean;
  isAdmin: boolean;
  canAccessDashboard: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    setToken(token);
    if (!token) {
      setUser(getStoredUser());
      setLoading(false);
      return;
    }
    api
      .getMe()
      .then((me) => {
        saveAuth(token, me);
        setUser(me);
      })
      .catch(() => {
        setUser(getStoredUser());
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await api.login(identifier, password);
    saveAuth(res.jwt, res.user);
    setToken(res.jwt);
    try {
      const me = await api.getMe();
      saveAuth(res.jwt, me);
      setUser(me);
    } catch {
      setUser(res.user);
    }
    router.push("/");
  }, [router]);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const res = await api.register(username, email, password);
      saveAuth(res.jwt, res.user);
      setToken(res.jwt);
      try {
        const me = await api.getMe();
        saveAuth(res.jwt, me);
        setUser(me);
      } catch {
        // Register always creates Students when role is missing from JWT payload.
        const fallback: User = {
          ...res.user,
          role: res.user.role ?? { id: 0, name: "Student" },
        };
        saveAuth(res.jwt, fallback);
        setUser(fallback);
      }
      router.push("/my-courses");
    },
    [router],
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    setToken(null);
    router.push("/login");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      isStudent: hasRole(user, [...ROLES.student]),
      isInstructor: hasRole(user, ["Instructor"]),
      isContentManager: hasRole(user, [...ROLES.contentManager]),
      isAdmin: hasRole(user, [...ROLES.admin]),
      canAccessDashboard: hasRole(user, [...ROLES.dashboard]),
    }),
    [user, token, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
