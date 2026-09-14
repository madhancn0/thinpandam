import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { isAdminToken } from "../_shared/admin.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const token = req.headers.get("x-admin-token");
    const supabase = getSupabase();
    if (!(await isAdminToken(supabase, token))) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const url = new URL(req.url);
    const status = url.searchParams.get("status") ?? "all";

    let query = supabase
      .from("orders")
      .select("id, order_number, customer, items, subtotal_paise, status, payment_method, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (status !== "all" && status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) throw new Error("Failed to fetch orders");

    return jsonResponse(200, { orders: data ?? [] });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});