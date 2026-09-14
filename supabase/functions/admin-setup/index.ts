import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { sha256Hex } from "../_shared/crypto.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const body = (await req.json()) as { passcode?: string; setupSecret?: string };

    if (!body.passcode || body.passcode.length < 4) {
      return jsonResponse(400, { error: "Passcode must be at least 4 characters" });
    }
    if (body.setupSecret !== Deno.env.get("SETUP_SECRET")) {
      return jsonResponse(403, { error: "Invalid setup secret" });
    }

    const hash = await sha256Hex(body.passcode);
    const supabase = getSupabase();

    const { error } = await supabase
      .from("admin_settings")
      .upsert({ id: 1, passcode_hash: hash }, { onConflict: "id" });

    if (error) throw new Error("Could not save passcode");

    return jsonResponse(200, { ok: true });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});