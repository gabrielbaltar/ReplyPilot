import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type User = {
  name: string;
  email: string;
  plan: "free" | "pro";
  org: string;
};

type AuthContextShape = {
  user: User | null;
  loading: boolean;
  login: (payload: Partial<User>) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextShape | undefined>(undefined);

const STORAGE_KEY = "replypilot:user";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setUser(JSON.parse(saved));
    }
    setLoading(false);
  }, []);

  const login = (payload: Partial<User>) => {
    const next: User = {
      name: payload.name || "Clínica Saúde Plena",
      email: payload.email || "contato@clinica.com",
      plan: (payload.plan as User["plan"]) || "free",
      org: payload.org || "Grupo Saúde Plena",
    };
    setUser(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
