/**
 * Runtime env parsing with safe fallbacks.
 * All vars must be prefixed with VITE_ to be exposed to the client.
 */

const mode = import.meta.env.MODE || "development";
const appUrl = (import.meta.env.VITE_APP_URL as string | undefined) || "http://localhost:5173";
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const googleClientSecret = import.meta.env.VITE_GOOGLE_CLIENT_SECRET as string | undefined;
const googleLocationIds =
  (import.meta.env.VITE_GBP_LOCATION_IDS as string | undefined)?.split(",").map((s) => s.trim()) || [];

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const openAiApiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;

const orgId = (import.meta.env.VITE_ORG_ID as string | undefined) || "";
const superadminEmail =
  (import.meta.env.VITE_SUPERADMIN_EMAIL as string | undefined) || "gabriel.baltar21@hotmail.com";

export const env = {
  mode,
  isProd: mode === "production",
  isStaging: mode === "staging" || mode === "preview",
  isDev: mode === "development",
  appUrl,
  apiBaseUrl,
  orgId,
  superadminEmail,
  supabase: {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    configured: Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl !== "YOUR_SUPABASE_URL"),
  },
  google: {
    clientId: googleClientId,
    clientSecret: googleClientSecret,
    locations: googleLocationIds,
    configured: Boolean(googleClientId && googleClientSecret),
  },
  stripe: {
    publishableKey: stripePublishableKey,
    configured: Boolean(stripePublishableKey),
  },
  openai: {
    apiKey: openAiApiKey,
    configured: Boolean(openAiApiKey),
  },
};

export const isDemoMode = !env.supabase.configured;

export function requireEnv(name: string, value?: string) {
  if (!value) {
    throw new Error(`Missing env: ${name}`);
  }
  return value;
}
