"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { User } from "@/types";
import { getProfile, logout as apiLogout, isLoggedIn } from "@/lib/api";

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 初始化：检查是否已登录，加载用户信息
  useEffect(() => {
    async function init() {
      if (!isLoggedIn()) {
        setLoading(false);
        return;
      }
      try {
        const profile = await getProfile();
        setUser({ id: 0, email: "", createdAt: "", profile } as User);
      } catch {
        // Token 过期或无效，清除
        apiLogout();
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const login = useCallback((u: User) => {
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await getProfile();
      setUser((prev) => prev ? { ...prev, profile } : null);
    } catch {
      // 静默失败
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
