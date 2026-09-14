const env = (import.meta.env as Record<string, string | undefined>) ?? {};

export const SUPABASE_CONFIG = {
  projectUrl: env.VITE_SUPABASE_URL ?? "https://REPLACE.supabase.co",
  anonKey: env.VITE_SUPABASE_ANON_KEY ?? "REPLACE",
  razorpayKeyId: env.VITE_RAZORPAY_KEY_ID ?? "rzp_test_REPLACE",
};

export const isBackendConfigured = (): boolean =>
  !SUPABASE_CONFIG.projectUrl.includes("REPLACE") &&
  !SUPABASE_CONFIG.anonKey.includes("REPLACE");