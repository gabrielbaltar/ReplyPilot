import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { auth } from "./database";
import { isSupabaseConfigured, supabase } from "./supabase";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: "user" | "admin" | "superadmin";
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signInWithGoogle: async () => ({ error: null }),
  signOut: async () => {},
  sendPasswordReset: async () => ({ error: null }),
});

export function useAuth() {
  return useContext(AuthContext);
}

// Mock user store (localStorage-based for persistence across refreshes)
const AUTH_KEY = "replypilot_auth_user";

function getStoredUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(AUTH_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function storeUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const stored = getStoredUser();
    if (stored) {
      setUser(stored);
    }
    setLoading(false);

    // SUPABASE: When connected, replace with:
    // const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    //   if (session?.user) {
    //     setUser({
    //       id: session.user.id,
    //       email: session.user.email!,
    //       name: session.user.user_metadata?.name || session.user.email!,
    //       role: session.user.user_metadata?.role || 'user',
    //     });
    //   } else {
    //     setUser(null);
    //   }
    //   setLoading(false);
    // });
    // return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!email || !password) return { error: "Email e senha sao obrigatorios" };
    const { error } = await auth.signIn(email, password);
    if (error) return { error };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        const u: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          name: data.user.user_metadata?.name || data.user.email || email,
          role: (data.user.user_metadata?.role as AuthUser["role"]) || "user",
        };
        setUser(u);
        storeUser(u);
        return { error: null };
      }
    }

    const fallbackUser: AuthUser = {
      id: "user-" + Date.now(),
      email,
      name: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      role: email.includes("admin") ? "superadmin" : "user",
    };
    setUser(fallbackUser);
    storeUser(fallbackUser);
    return { error: null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    if (!email || !password || !name) return { error: "Todos os campos sao obrigatorios" };
    if (password.length < 6) return { error: "A senha deve ter pelo menos 6 caracteres" };

    const { error } = await auth.signUp(email, password, name);
    if (error) return { error };

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        const u: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          name: data.user.user_metadata?.name || name,
          role: (data.user.user_metadata?.role as AuthUser["role"]) || "user",
        };
        setUser(u);
        storeUser(u);
        return { error: null };
      }
    }

    const fallbackUser: AuthUser = { id: "user-" + Date.now(), email, name, role: "user" };
    setUser(fallbackUser);
    storeUser(fallbackUser);
    return { error: null };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await auth.signInWithGoogle();
    if (error) return { error };

    // Supabase OAuth redireciona, entao so setamos user no fallback
    if (!isSupabaseConfigured || !supabase) {
      const mockUser: AuthUser = {
        id: "google-user-" + Date.now(),
        email: "usuario@gmail.com",
        name: "Dr. Paulo Mendes",
        role: "user",
      };
      setUser(mockUser);
      storeUser(mockUser);
    }
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await auth.signOut();
    setUser(null);
    storeUser(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!email) return { error: "Email e obrigatorio" };
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password",
      });
      if (error) return { error: error.message };
    }
    await new Promise((r) => setTimeout(r, 800));
    return { error: null };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signInWithGoogle, signOut, sendPasswordReset }}>
      {children}
    </AuthContext.Provider>
  );
}
