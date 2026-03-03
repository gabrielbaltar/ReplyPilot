/**
 * =============================================================================
 * DATABASE SERVICE - ReplyPilot
 * =============================================================================
 * Camada de acesso a dados com fallback para mock local.
 * Quando o Supabase estiver conectado, troque os metodos para usar supabase client.
 *
 * COMO MIGRAR PARA SUPABASE:
 * 1. Instale: pnpm add @supabase/supabase-js
 * 2. Configure supabase.ts com suas credenciais
 * 3. Em cada metodo abaixo, descomente o bloco "// SUPABASE:" e remova o mock
 * =============================================================================
 */

import { isSupabaseConfigured, supabase } from "./supabase";
import { env } from "./env";
import {
  reviews as mockReviews,
  units as mockUnits,
  auditLogs as mockAuditLogs,
  type Review,
  type Unit,
} from "../data/mock-data";

// ---- Estado local (mock) ----
let localReviews = [...mockReviews];
let localUnits = [...mockUnits];
const ORG_STORAGE_KEY = "replypilot_current_org_id";
const ONBOARDING_STORAGE_KEY = "replypilot_onboarding_state";

type OnboardingStateRecord = {
  completed: boolean;
  current_step: number;
  google_connected: boolean;
  units_selected: string[];
  rules_configured: boolean;
  brand_voice_configured: boolean;
  first_sync_done: boolean;
};

const defaultOnboardingState: OnboardingStateRecord = {
  completed: false,
  current_step: 0,
  google_connected: false,
  units_selected: [],
  rules_configured: false,
  brand_voice_configured: false,
  first_sync_done: false,
};

function getStoredOrgId() {
  try {
    return localStorage.getItem(ORG_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeOrgId(orgId: string | null) {
  try {
    if (orgId) localStorage.setItem(ORG_STORAGE_KEY, orgId);
    else localStorage.removeItem(ORG_STORAGE_KEY);
  } catch {
    // no-op in non-browser contexts
  }
}

function getStoredOnboardingState(): OnboardingStateRecord | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return null;
    return { ...defaultOnboardingState, ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

function storeOnboardingState(state: Partial<OnboardingStateRecord> | null) {
  try {
    if (!state) {
      localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      return;
    }
    localStorage.setItem(
      ONBOARDING_STORAGE_KEY,
      JSON.stringify({ ...defaultOnboardingState, ...state })
    );
  } catch {
    // no-op in non-browser contexts
  }
}

async function resolveCurrentOrgId() {
  if (!isSupabaseConfigured || !supabase) {
    return env.orgId || null;
  }

  const storedOrgId = getStoredOrgId();
  if (storedOrgId) return storedOrgId;
  if (env.orgId) return env.orgId;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  let membershipQuery = supabase.from("team_members").select("org_id").eq("user_id", user.id).limit(1);
  let membershipResult = await membershipQuery.maybeSingle();

  if (!membershipResult.data?.org_id && user.email) {
    membershipResult = await supabase.from("team_members").select("org_id").eq("email", user.email).limit(1).maybeSingle();
  }

  const orgId = membershipResult.data?.org_id || null;
  if (orgId) storeOrgId(orgId);
  return orgId;
}

async function ensureWorkspaceForUser(input: { id: string; email: string; name?: string }) {
  if (!isSupabaseConfigured || !supabase || !input.email) return { orgId: env.orgId || null, error: null };

  const existingOrgId = await resolveCurrentOrgId();
  if (existingOrgId) return { orgId: existingOrgId, error: null };
  const { data, error } = await supabase.rpc("bootstrap_current_user");
  if (error || !data) {
    return { orgId: null, error: error?.message || "Falha ao provisionar workspace do usuario" };
  }
  storeOrgId(data);
  return { orgId: data, error: null };
}

// =============================================================================
// AUTH (preparado para Supabase Auth)
// =============================================================================

export const auth = {
  /** Login com email/senha */
  async signIn(email: string, password: string) {
    if (isSupabaseConfigured && supabase) {
      const { error, data } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data?.user) return { user: data?.user ?? null, error: error?.message ?? null };
      const workspace = await ensureWorkspaceForUser({
        id: data.user.id,
        email: data.user.email || email,
        name: data.user.user_metadata?.name,
      });
      return { user: data.user, error: workspace.error };
    }
    console.warn("[Auth] Supabase nao configurado para login real");
    return {
      user: null,
      error: "Autenticacao indisponivel. Crie o arquivo .env.development com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.",
    };
  },

  /** Criar conta */
  async signUp(email: string, password: string, name: string) {
    if (isSupabaseConfigured && supabase) {
      const { error, data } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
      if (error || !data?.user) return { user: data?.user ?? null, error: error?.message ?? null };
      if (data.session) {
        const workspace = await ensureWorkspaceForUser({
          id: data.user.id,
          email: data.user.email || email,
          name,
        });
        return { user: data.user, error: workspace.error };
      }
      return { user: data.user, error: null };
    }
    console.warn("[Auth] Supabase nao configurado para cadastro real");
    return {
      user: null,
      error: "Cadastro indisponivel. Crie o arquivo .env.development com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.",
    };
  },

  /** OAuth com Google */
  async signInWithGoogle() {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/onboarding",
          scopes: "openid email profile https://www.googleapis.com/auth/business.manage",
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      return { error: error?.message ?? null };
    }
    console.warn("[Auth] Supabase nao configurado para OAuth");
    return {
      error: "Google login indisponivel. Configure o Supabase no arquivo .env.development antes de testar.",
    };
  },

  /** Logout */
  async signOut() {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      storeOrgId(null);
      storeOnboardingState(null);
      return { error: error?.message ?? null };
    }
    console.log("[Mock Auth] signOut");
    storeOnboardingState(null);
    return { error: null };
  },

  /** Usuario atual */
  async getUser() {
    if (isSupabaseConfigured && supabase) {
      return supabase.auth.getUser();
    }
    return {
      data: {
        user: { id: "mock-user", email: "demo@replypilot.com", user_metadata: { name: "Dr. Paulo" } },
      },
      error: null,
    };
  },

  async hydrateSessionUser() {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return { user: null, error: error?.message ?? null };
      const workspace = await ensureWorkspaceForUser({
        id: data.user.id,
        email: data.user.email || "",
        name: data.user.user_metadata?.name,
      });
      return { user: data.user, error: workspace.error };
    }
    return {
      user: { id: "mock-user", email: "demo@replypilot.com", user_metadata: { name: "Dr. Paulo" } },
      error: null,
    };
  },

  /** Listener de mudanca de auth */
  onAuthStateChange(callback: (event: string, session: any) => void) {
    if (isSupabaseConfigured && supabase) {
      return supabase.auth.onAuthStateChange(callback);
    }
    console.log("[Mock Auth] onAuthStateChange registered");
    return { data: { subscription: { unsubscribe: () => {} } } };
  },
};

// =============================================================================
// REVIEWS
// =============================================================================

export const reviewsDb = {
  async getAll(filters?: { status?: string; rating?: number; unitId?: string; channel?: string }) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: [], error: "Nenhuma organizacao vinculada ao usuario" };
      let query = supabase.from("reviews").select("*").eq("org_id", currentOrgId).order("reviewed_at", { ascending: false });
      if (filters?.status && filters.status !== "all") query = query.eq("status", filters.status);
      if (filters?.rating) query = query.eq("rating", filters.rating);
      if (filters?.unitId) query = query.eq("unit_id", filters.unitId);
      if (filters?.channel) query = query.eq("channel", filters.channel);
      return query;
    }

    let result = [...localReviews];
    if (filters?.status && filters.status !== "all") result = result.filter((r) => r.status === filters.status);
    if (filters?.rating) result = result.filter((r) => r.rating === filters.rating);
    return { data: result, error: null };
  },

  async getById(id: string) {
    if (isSupabaseConfigured && supabase) {
      return supabase.from("reviews").select("*").eq("id", id).single();
    }
    const review = localReviews.find((r) => r.id === id);
    return { data: review || null, error: review ? null : "Not found" };
  },

  async updateStatus(id: string, status: Review["status"], response?: string) {
    if (isSupabaseConfigured && supabase) {
      const update: any = { status, updated_at: new Date().toISOString() };
      if (response) update.draft_response = response;
      if (status === "posted") update.responded_at = new Date().toISOString();
      return supabase.from("reviews").update(update).eq("id", id);
    }

    localReviews = localReviews.map((r) =>
      r.id === id ? { ...r, status, ...(response ? { draftResponse: response } : {}) } : r
    );
    return { error: null };
  },

  async bulkUpdateStatus(ids: string[], status: Review["status"]) {
    if (isSupabaseConfigured && supabase) {
      return supabase.from("reviews").update({ status }).in("id", ids);
    }
    localReviews = localReviews.map((r) => (ids.includes(r.id) ? { ...r, status } : r));
    return { error: null };
  },

  async getStats() {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: null, error: "Nenhuma organizacao vinculada ao usuario" };
      const { data, error } = await supabase.rpc("get_review_stats", { org: currentOrgId });
      return { data, error: error?.message ?? null };
    }
    const total = localReviews.length;
    const replied = localReviews.filter((r) => r.status !== "none").length;
    const avgRating = localReviews.reduce((s, r) => s + r.rating, 0) / total;
    return {
      data: { total, replied, repliedPercent: Math.round((replied / total) * 100), avgRating: avgRating.toFixed(1), avgResponseTimeHours: 2.4 },
      error: null,
    };
  },
};

// =============================================================================
// UNITS
// =============================================================================

export const unitsDb = {
  async getAll() {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: [], error: "Nenhuma organizacao vinculada ao usuario" };
      return supabase.from("units").select("*").eq("org_id", currentOrgId);
    }
    return { data: localUnits, error: null };
  },

  async sync(unitId?: string) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: null, error: "Nenhuma organizacao vinculada ao usuario" };

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        return { data: null, error: sessionError.message };
      }

      const providerToken = session?.provider_token;
      if (!providerToken) {
        return {
          data: null,
          error:
            "Sua sessao atual nao possui token Google Business. Entre novamente com Google e aprove o acesso ao Google Business Profile.",
        };
      }

      return supabase.functions.invoke("sync-reviews", {
        body: { unitId, orgId: currentOrgId, providerToken },
      });
    }
    console.log("[Mock] Sync triggered for unit:", unitId || "all");
    return { data: { newReviews: 3, synced: true }, error: null };
  },

  async upsertGoogleLocations(
    locations: Array<{ externalId: string; name: string; address: string }>
  ) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: [], error: "Nenhuma organizacao vinculada ao usuario" };

      const { data: existingRows, error: existingError } = await supabase
        .from("units")
        .select("id, google_place_id")
        .eq("org_id", currentOrgId);

      if (existingError) return { data: [], error: existingError.message };

      const existingByExternalId = new Map(
        (existingRows || [])
          .filter((row) => row.google_place_id)
          .map((row) => [row.google_place_id as string, row.id])
      );

      const now = new Date().toISOString();

      for (const location of locations) {
        const payload = {
          org_id: currentOrgId,
          name: location.name,
          address: location.address,
          google_place_id: location.externalId,
          connected: true,
          last_sync_at: now,
          review_count: 0,
        };

        const existingId = existingByExternalId.get(location.externalId);

        if (existingId) {
          const { error } = await supabase.from("units").update(payload).eq("id", existingId);
          if (error) return { data: [], error: error.message };
        } else {
          const { error } = await supabase.from("units").insert(payload);
          if (error) return { data: [], error: error.message };
        }
      }

      return this.getAll();
    }

    const existingByExternalId = new Map(localUnits.map((unit) => [unit.id, unit]));

    for (const location of locations) {
      const existing = existingByExternalId.get(location.externalId);
      if (existing) {
        existing.name = location.name;
        existing.address = location.address;
        existing.connected = true;
        existing.lastSync = new Date().toISOString();
      } else {
        localUnits.push({
          id: location.externalId,
          name: location.name,
          address: location.address,
          connected: true,
          lastSync: new Date().toISOString(),
          reviewCount: 0,
        });
      }
    }

    return { data: localUnits, error: null };
  },
};

// =============================================================================
// BRAND VOICE
// =============================================================================

export const brandVoiceDb = {
  async get() {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: null, error: "Nenhuma organizacao vinculada ao usuario" };
      return supabase.from("brand_voice").select("*").eq("org_id", currentOrgId).maybeSingle();
    }
    return {
      data: {
        tone: "profissional" as const,
        formality: 3,
        emoji_level: 1,
        signature: "-- Equipe Saude Plena",
        cta: "wa.me/5511999999999",
        do_not_say: ["gratis", "barato", "desconto", "promocao"],
      },
      error: null,
    };
  },

  async update(data: any) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { error: "Nenhuma organizacao vinculada ao usuario" };
      const { error } = await supabase
        .from("brand_voice")
        .upsert({ ...data, org_id: currentOrgId }, { onConflict: "org_id" });
      return { error: error?.message ?? null };
    }
    console.log("[Mock] Brand voice updated:", data);
    return { error: null };
  },
};

// =============================================================================
// AUTOMATION RULES
// =============================================================================

export const automationDb = {
  async get() {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: null, error: "Nenhuma organizacao vinculada ao usuario" };
      return supabase
        .from("automation_rules")
        .select("*")
        .eq("org_id", currentOrgId)
        .is("unit_id", null)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
    }
    return {
      data: {
        enabled: true,
        auto_generate: true,
        auto_publish: true,
        min_stars_auto_publish: 4,
        require_approval_max_stars: 3,
        schedule_start: "08:00",
        schedule_end: "20:00",
        daily_limit: 20,
        blocked_words: ["processo", "advogado", "denuncia"],
      },
      error: null,
    };
  },

  async update(data: any) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { error: "Nenhuma organizacao vinculada ao usuario" };
      const payload = { ...data, org_id: currentOrgId };

      if (!payload.unit_id) {
        const { data: existing, error: existingError } = await supabase
          .from("automation_rules")
          .select("id")
          .eq("org_id", currentOrgId)
          .is("unit_id", null)
          .maybeSingle();

        if (existingError) return { error: existingError.message };

        if (existing?.id) {
          const { error } = await supabase.from("automation_rules").update(payload).eq("id", existing.id);
          return { error: error?.message ?? null };
        }

        const { error } = await supabase.from("automation_rules").insert(payload);
        return { error: error?.message ?? null };
      }

      const { error } = await supabase
        .from("automation_rules")
        .upsert(payload, { onConflict: "org_id,unit_id" });
      return { error: error?.message ?? null };
    }
    console.log("[Mock] Automation rules updated:", data);
    return { error: null };
  },
};

// =============================================================================
// AUDIT LOGS
// =============================================================================

export const auditDb = {
  async getAll(limit = 50) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: [], error: "Nenhuma organizacao vinculada ao usuario" };
      return supabase
        .from("audit_logs")
        .select("*")
        .eq("org_id", currentOrgId)
        .order("created_at", { ascending: false })
        .limit(limit);
    }
    return { data: mockAuditLogs, error: null };
  },

  async insert(log: { event_type: string; event_description: string; review_summary?: string }) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { error: "Nenhuma organizacao vinculada ao usuario" };
      return supabase.from("audit_logs").insert({ ...log, org_id: currentOrgId });
    }
    console.log("[Mock] Audit log inserted:", log);
    return { error: null };
  },
};

// =============================================================================
// ONBOARDING
// =============================================================================

export const onboardingDb = {
  async getState() {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { data: null, error: "Nenhuma organizacao vinculada ao usuario" };
      const { data, error } = await supabase
        .from("onboarding_state")
        .select("*")
        .eq("org_id", currentOrgId)
        .maybeSingle();

      if (error) {
        return { data: getStoredOnboardingState(), error: error.message };
      }

      if (data) {
        const normalized = { ...defaultOnboardingState, ...data };
        storeOnboardingState(normalized);
        return { data: normalized, error: null };
      }

      const { data: created, error: createError } = await supabase
        .from("onboarding_state")
        .upsert({ ...defaultOnboardingState, org_id: currentOrgId }, { onConflict: "org_id" })
        .select("*")
        .single();

      if (createError) {
        return { data: getStoredOnboardingState(), error: createError.message };
      }

      const normalized = { ...defaultOnboardingState, ...created };
      storeOnboardingState(normalized);
      return { data: normalized, error: null };
    }
    const saved = getStoredOnboardingState();
    if (saved) {
      return { data: saved, error: null };
    }
    return {
      data: { ...defaultOnboardingState },
      error: null,
    };
  },

  async updateState(state: Partial<OnboardingStateRecord>) {
    if (isSupabaseConfigured && supabase) {
      const currentOrgId = await resolveCurrentOrgId();
      if (!currentOrgId) return { error: "Nenhuma organizacao vinculada ao usuario" };
      const existing = await this.getState();
      const payload = {
        ...defaultOnboardingState,
        ...(existing.data || {}),
        ...state,
        org_id: currentOrgId,
      };
      const { data, error } = await supabase
        .from("onboarding_state")
        .upsert(payload, { onConflict: "org_id" })
        .select("*")
        .single();

      if (!error && data) {
        storeOnboardingState(data);
      }

      return { data, error: error?.message ?? null };
    }
    const nextState = { ...defaultOnboardingState, ...(getStoredOnboardingState() || {}), ...state };
    storeOnboardingState(nextState);
    return { data: nextState, error: null };
  },

  async markComplete(state?: Partial<OnboardingStateRecord>) {
    return this.updateState({
      ...state,
      completed: true,
      current_step: 6,
    });
  },

  isCompleted() {
    return getStoredOnboardingState()?.completed === true;
  },
};

// =============================================================================
// ORGANIZATION
// =============================================================================

export const orgDb = {
  async get() {
    const currentOrgId = await resolveCurrentOrgId();
    if (!currentOrgId) {
      return { data: null, error: "Nenhuma organizacao vinculada ao usuario" };
    }
    if (isSupabaseConfigured && supabase) {
      return supabase.from("organizations").select("*").eq("id", currentOrgId).single();
    }
    return {
      data: {
        id: "org-1",
        name: "Clinica Saude Plena",
        slug: "saude-plena",
        plan: "free" as const,
        trial_ends_at: "2026-03-14T00:00:00Z",
      },
      error: null,
    };
  },

  async update(data: any) {
    const currentOrgId = await resolveCurrentOrgId();
    if (!currentOrgId) {
      return { error: "Nenhuma organizacao vinculada ao usuario" };
    }
    if (isSupabaseConfigured && supabase) {
      return supabase.from("organizations").update(data).eq("id", currentOrgId);
    }
    console.log("[Mock] Org updated:", data);
    return { error: null };
  },
};

// =============================================================================
// TEAM
// =============================================================================

export const teamDb = {
  async getMembers() {
    const currentOrgId = await resolveCurrentOrgId();
    if (!currentOrgId) {
      return { data: [], error: "Nenhuma organizacao vinculada ao usuario" };
    }
    if (isSupabaseConfigured && supabase) {
      return supabase.from("team_members").select("*").eq("org_id", currentOrgId);
    }
    return {
      data: [
        { id: "m1", name: "Dr. Paulo Pereira", email: "paulo@saudeplena.com", role: "owner" },
        { id: "m2", name: "Ana Rodrigues", email: "ana@saudeplena.com", role: "admin" },
        { id: "m3", name: "Carlos Lima", email: "carlos@saudeplena.com", role: "member" },
      ],
      error: null,
    };
  },

  async invite(email: string, role: string) {
    const currentOrgId = await resolveCurrentOrgId();
    if (!currentOrgId) {
      return { error: "Nenhuma organizacao vinculada ao usuario" };
    }
    if (isSupabaseConfigured && supabase) {
      return supabase.from("team_members").insert({ org_id: currentOrgId, email, name: email, role, invited_at: new Date().toISOString() });
    }
    console.log("[Mock] Team invite:", email, role);
    return { error: null };
  },
};
