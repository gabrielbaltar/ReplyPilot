import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { config, isDemo } from "../config";

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (isDemo) return null;
  if (!client && config.supabaseUrl && config.supabaseAnonKey) {
    client = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { autoRefreshToken: true, persistSession: true },
    });
  }
  return client;
}

export const supabaseStatus = {
  configured: !isDemo,
  message: isDemo ? "Demo mode: configure SUPABASE to persist dados" : "Supabase pronto",
};
