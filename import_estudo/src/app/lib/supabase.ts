/**
 * =============================================================================
 * SUPABASE CLIENT - ReplyPilot
 * =============================================================================
 *
 * COMO CONECTAR:
 * 1. Crie um projeto no https://supabase.com
 * 2. Copie a URL e a ANON KEY do projeto
 * 3. Substitua as variaveis abaixo
 * 4. Execute o SQL do arquivo /src/app/lib/schema.sql no SQL Editor do Supabase
 * 5. Ative Authentication > Providers > Email no dashboard do Supabase
 *
 * IMPORTANTE: Este app usa dados mock enquanto o Supabase nao esta conectado.
 * Todas as funcoes em database.ts verificam se o Supabase esta disponivel
 * e fazem fallback para dados locais automaticamente.
 * =============================================================================
 */

// ---- SUBSTITUA AQUI COM SUAS CREDENCIAIS SUPABASE ----
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

// Flag que indica se o Supabase esta configurado
export const isSupabaseConfigured =
  SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

/**
 * Cliente Supabase placeholder.
 * Quando o Supabase for conectado, descomente o import abaixo:
 *
 * import { createClient } from '@supabase/supabase-js';
 * export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
 */
export const supabase: any = isSupabaseConfigured
  ? null // Substitua por: createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/**
 * Tipos do banco de dados Supabase (Database types)
 * Gere automaticamente com: npx supabase gen types typescript
 */
export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          plan: "free" | "pro" | "business";
          trial_ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["organizations"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["organizations"]["Insert"]>;
      };
      units: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          address: string;
          google_place_id: string | null;
          connected: boolean;
          last_sync_at: string | null;
          review_count: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["units"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["units"]["Insert"]>;
      };
      reviews: {
        Row: {
          id: string;
          unit_id: string;
          org_id: string;
          author: string;
          rating: number;
          text: string;
          channel: "google" | "ifood" | "playstore";
          status: "none" | "draft" | "approved" | "posted" | "failed";
          sentiment: "positive" | "negative" | "neutral" | null;
          themes: string[];
          risk_level: "low" | "medium" | "high";
          draft_response: string | null;
          posted_response: string | null;
          external_review_id: string | null;
          reviewed_at: string;
          responded_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["reviews"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
      };
      brand_voice: {
        Row: {
          id: string;
          org_id: string;
          tone: "profissional" | "leve" | "premium";
          formality: number;
          emoji_level: number;
          signature: string;
          cta: string;
          do_not_say: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["brand_voice"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["brand_voice"]["Insert"]>;
      };
      automation_rules: {
        Row: {
          id: string;
          org_id: string;
          unit_id: string | null;
          enabled: boolean;
          auto_generate: boolean;
          auto_publish: boolean;
          min_stars_auto_publish: number;
          require_approval_max_stars: number;
          schedule_start: string;
          schedule_end: string;
          daily_limit: number;
          blocked_words: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["automation_rules"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["automation_rules"]["Insert"]>;
      };
      team_members: {
        Row: {
          id: string;
          org_id: string;
          user_id: string;
          email: string;
          name: string;
          role: "owner" | "admin" | "member";
          invited_at: string;
          accepted_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["team_members"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["team_members"]["Insert"]>;
      };
      audit_logs: {
        Row: {
          id: string;
          org_id: string;
          user_id: string | null;
          user_name: string;
          event_type: "generate" | "approve" | "publish" | "failed" | "sync" | "edit" | "settings";
          event_description: string;
          review_id: string | null;
          review_summary: string;
          metadata: Record<string, any> | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["audit_logs"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
      };
      onboarding_state: {
        Row: {
          id: string;
          org_id: string;
          completed: boolean;
          current_step: number;
          google_connected: boolean;
          units_selected: string[];
          rules_configured: boolean;
          brand_voice_configured: boolean;
          first_sync_done: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["onboarding_state"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["onboarding_state"]["Insert"]>;
      };
    };
  };
}
