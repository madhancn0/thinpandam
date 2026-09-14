import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { sha256Hex, safeEqual, randomToken } from "../_shared/crypto.ts";
import { ADMIN_TOKEN_TTL_MS } from "../_shared/admin.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const body = (await req.json()) as { passcode?: string };
    if (!body.passcode) return jsonResponse(400, { error: "Passcode required" });

    const supabase = getSupabase();
    const { data: admin } = await supabase
      .from("admin_settings")
      .select("passcode_hash")
      .eq("id", 1)
      .maybeSingle();

    if (!admin?.passcode_hash) {
      return jsonResponse(500, { error: "Admin passcode not configured. Run admin-setup first." });
    }

    const inputHash = await sha256Hex(body.passcode);
    if (!safeEqual(inputHash, admin.passcode_hash)) {
      return jsonResponse(401, { error: "Invalid passcode" });
    }

    // Mint a short-lived token (clear all expired tokens opportunistically).
    const rawToken = randomToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + ADMIN_TOKEN_TTL_MS).toISOString();

    await supabase.from("admin_tokens").delete().lte("expires_at", new Date().toISOString());
    await supabase.from("admin_tokens").insert({ token_hash: tokenHash, expires_at: expiresAt });

    return jsonResponse(200, { token: rawToken, expiresAt });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});