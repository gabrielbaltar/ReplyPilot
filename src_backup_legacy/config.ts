export const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined,
  openAiKey: import.meta.env.VITE_OPENAI_API_KEY as string | undefined,
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined,
  googleClientSecret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET as string | undefined,
  gbpLocationIds: (import.meta.env.VITE_GBP_LOCATION_IDS as string | undefined)?.split(",") || [],
  appUrl: (import.meta.env.VITE_APP_URL as string | undefined) || "http://localhost:5173",
};

export const isDemo = !config.supabaseUrl || !config.supabaseAnonKey;
