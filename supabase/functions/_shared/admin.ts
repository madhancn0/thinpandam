import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { sha256Hex } from "./crypto.ts";

export const ADMIN_TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export async function isAdminToken(supabase: SupabaseClient, token: string | null): Promise<boolean> {
  if (!token) return false;
  const tokenHash = await sha256Hex(token);
  const { data } = await supabase
    .from("admin_tokens")
    .select("expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();
  if (!data) return false;
  return new Date((data as { expires_at: string }).expires_at).getTime() > Date.now();
}