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
const currentOrgId = env.orgId;
let localReviews = [...mockReviews];
let localUnits = [...mockUnits];
let localOnboardingCompleted = false;

// =============================================================================
// AUTH (preparado para Supabase Auth)
// =============================================================================

export const auth = {
  /** Login com email/senha */
  async signIn(email: string, password: string) {
    if (isSupabaseConfigured && supabase) {
      const { error, data } = await supabase.auth.signInWithPassword({ email, password });
      return { user: data?.user ?? null, error: error?.message ?? null };
    }
    console.log("[Mock Auth] signIn:", email);
    return { user: { id: "mock-user", email }, error: null };
  },

  /** Criar conta */
  async signUp(email: string, password: string, name: string) {
    if (isSupabaseConfigured && supabase) {
      const { error, data } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
      return { user: data?.user ?? null, error: error?.message ?? null };
    }
    console.log("[Mock Auth] signUp:", email, name);
    return { user: { id: "mock-user", email }, error: null };
  },

  /** OAuth com Google */
  async signInWithGoogle() {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/onboarding" },
      });
      return { error: error?.message ?? null };
    }
    console.log("[Mock Auth] signInWithGoogle");
    return { error: null };
  },

  /** Logout */
  async signOut() {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      return { error: error?.message ?? null };
    }
    console.log("[Mock Auth] signOut");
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
      return supabase.from("units").select("*").eq("org_id", currentOrgId);
    }
    return { data: localUnits, error: null };
  },

  async sync(unitId?: string) {
    if (isSupabaseConfigured && supabase) {
      return supabase.functions.invoke("sync-reviews", { body: { unitId, orgId: currentOrgId } });
    }
    console.log("[Mock] Sync triggered for unit:", unitId || "all");
    return { data: { newReviews: 3, synced: true }, error: null };
  },
};

// =============================================================================
// BRAND VOICE
// =============================================================================

export const brandVoiceDb = {
  async get() {
    if (isSupabaseConfigured && supabase) {
      return supabase.from("brand_voice").select("*").eq("org_id", currentOrgId).single();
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
      return supabase.from("brand_voice").upsert({ ...data, org_id: currentOrgId });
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
      return supabase.from("automation_rules").select("*").eq("org_id", currentOrgId).is("unit_id", null).single();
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
      return supabase.from("automation_rules").upsert({ ...data, org_id: currentOrgId });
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
      return supabase.from("onboarding_state").select("*").eq("org_id", currentOrgId).single();
    }
    const saved = localStorage.getItem("replypilot_onboarding");
    if (saved) {
      return { data: JSON.parse(saved), error: null };
    }
    return {
      data: { completed: false, current_step: 0, google_connected: false, units_selected: [], rules_configured: false, brand_voice_configured: false, first_sync_done: false },
      error: null,
    };
  },

  async updateState(state: any) {
    if (isSupabaseConfigured && supabase) {
      return supabase.from("onboarding_state").upsert({ ...state, org_id: currentOrgId });
    }
    localStorage.setItem("replypilot_onboarding", JSON.stringify(state));
    return { error: null };
  },

  async markComplete() {
    if (isSupabaseConfigured && supabase) {
      return supabase.from("onboarding_state").update({ completed: true }).eq("org_id", currentOrgId);
    }
    const state = { completed: true, current_step: 6 };
    localStorage.setItem("replypilot_onboarding", JSON.stringify(state));
    localOnboardingCompleted = true;
    return { error: null };
  },

  isCompleted() {
    const saved = localStorage.getItem("replypilot_onboarding");
    if (saved) {
      try {
        return JSON.parse(saved).completed === true;
      } catch {
        return false;
      }
    }
    return false;
  },
};

// =============================================================================
// ORGANIZATION
// =============================================================================

export const orgDb = {
  async get() {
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
    if (isSupabaseConfigured && supabase) {
      return supabase.from("team_members").insert({ org_id: currentOrgId, email, name: email, role, invited_at: new Date().toISOString() });
    }
    console.log("[Mock] Team invite:", email, role);
    return { error: null };
  },
};
