import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { auth } from "./database";
import { isSupabaseConfigured, supabase } from "./supabase";
import { env } from "./env";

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

// Sessao local usada apenas para espelhar o usuario autenticado atual.
const AUTH_KEY = "replypilot_auth_user";

function storeUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

function normalizeRole(email?: string, metadataRole?: string): AuthUser["role"] {
  if (email?.toLowerCase() === env.superadminEmail.toLowerCase()) return "superadmin";
  if (metadataRole === "superadmin" || metadataRole === "admin") return metadataRole;
  return "user";
}

function toAuthUser(input: {
  id: string;
  email?: string | null;
  name?: string | null;
  role?: string | null;
}): AuthUser {
  const safeEmail = input.email || "";
  return {
    id: input.id,
    email: safeEmail,
    name: input.name || safeEmail || "Usuario",
    role: normalizeRole(safeEmail, input.role || undefined),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      if (isSupabaseConfigured && supabase) {
        const result = await auth.hydrateSessionUser();
        if (!mounted) return;
        if (result.user) {
          const nextUser = toAuthUser({
            id: result.user.id,
            email: result.user.email,
            name: result.user.user_metadata?.name || result.user.email,
            role: result.user.user_metadata?.role,
          });
          setUser(nextUser);
          storeUser(nextUser);
        } else {
          setUser(null);
          storeUser(null);
        }
        setLoading(false);
        return;
      }

      if (!mounted) return;
      setUser(null);
      storeUser(null);
      setLoading(false);
    };

    hydrate();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        mounted = false;
      };
    }

    const {
      data: { subscription },
    } = auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const result = await auth.hydrateSessionUser();
        if (!mounted || !result.user) return;
        const nextUser = toAuthUser({
          id: result.user.id,
          email: result.user.email,
          name: result.user.user_metadata?.name || result.user.email,
          role: result.user.user_metadata?.role,
        });
        setUser(nextUser);
        storeUser(nextUser);
      } else {
        setUser(null);
        storeUser(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!email || !password) return { error: "Email e senha sao obrigatorios" };
    const { error } = await auth.signIn(email, password);
    if (error) return { error };

    if (isSupabaseConfigured && supabase) {
      const result = await auth.hydrateSessionUser();
      if (result.user) {
        const nextUser = toAuthUser({
          id: result.user.id,
          email: result.user.email || email,
          name: result.user.user_metadata?.name || result.user.email || email,
          role: result.user.user_metadata?.role,
        });
        setUser(nextUser);
        storeUser(nextUser);
        return { error: null };
      }
      return { error: result.error || "Nao foi possivel validar a sessao do usuario." };
    }
    return {
      error: "Autenticacao indisponivel. Configure o Supabase antes de usar login e cadastro.",
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    if (!email || !password || !name) return { error: "Todos os campos sao obrigatorios" };
    if (password.length < 6) return { error: "A senha deve ter pelo menos 6 caracteres" };

    const { error } = await auth.signUp(email, password, name);
    if (error) return { error };

    if (isSupabaseConfigured && supabase) {
      const result = await auth.hydrateSessionUser();
      if (result.user) {
        const nextUser = toAuthUser({
          id: result.user.id,
          email: result.user.email || email,
          name: result.user.user_metadata?.name || name,
          role: result.user.user_metadata?.role,
        });
        setUser(nextUser);
        storeUser(nextUser);
        return { error: null };
      }

      const autoLogin = await auth.signIn(email, password);
      if (!autoLogin.error) {
        const hydrated = await auth.hydrateSessionUser();
        if (hydrated.user) {
          const nextUser = toAuthUser({
            id: hydrated.user.id,
            email: hydrated.user.email || email,
            name: hydrated.user.user_metadata?.name || name,
            role: hydrated.user.user_metadata?.role,
          });
          setUser(nextUser);
          storeUser(nextUser);
          return { error: null };
        }
      }

      return {
        error:
          "Conta criada, mas sem sessao ativa. No Supabase, desative a confirmacao obrigatoria de email para login imediato ou confirme o email antes de entrar.",
      };
    }
    return {
      error: "Cadastro indisponivel. Configure o Supabase antes de usar login e cadastro.",
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await auth.signInWithGoogle();
    if (error) return { error };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await auth.signOut();
    setUser(null);
    storeUser(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!email) return { error: "Email e obrigatorio" };
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: "Recuperacao de senha indisponivel. Configure o Supabase antes de testar.",
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signInWithGoogle, signOut, sendPasswordReset }}>
      {children}
    </AuthContext.Provider>
  );
}
