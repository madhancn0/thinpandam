import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { isAdminToken } from "../_shared/admin.ts";
import { sendOrderEmail, type EmailStatus } from "../_shared/email.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const token = req.headers.get("x-admin-token");
    const supabase = getSupabase();
    if (!(await isAdminToken(supabase, token))) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const body = (await req.json()) as { orderId?: string; status?: string };
    const orderId = body.orderId?.trim() ?? "";
    const status = body.status?.trim() ?? "";

    if (!orderId) return jsonResponse(400, { error: "Order ID required" });

    const { data: order } = await supabase
      .from("orders")
      .select("id, status, payment_method, order_number, customer")
      .eq("id", orderId)
      .maybeSingle();

    if (!order) return jsonResponse(404, { error: "Order not found" });

    const current = order.status as string;
    const isUpi = order.payment_method === "upi";

    if (current === "delivered" || current === "cancelled" || current === "failed") {
      return jsonResponse(400, { error: `Cannot update an order with status "${current}"` });
    }

    const allowed = new Set<string>();
    if (current === "created") {
      allowed.add("cancelled");
      if (isUpi) allowed.add("paid"); // seller confirms a manual UPI payment
    } else if (current === "paid") {
      allowed.add("confirmed");
      allowed.add("cancelled");
    } else if (current === "confirmed") {
      allowed.add("dispatched");
      allowed.add("cancelled");
    } else if (current === "dispatched") {
      allowed.add("delivered");
      allowed.add("cancelled");
    }

    if (!allowed.has(status)) {
      return jsonResponse(400, {
        error: `Cannot move order from "${current}" to "${status}"`,
      });
    }

    const patch: Record<string, unknown> = { status };
    if (status === "paid") patch.paid_at = new Date().toISOString();

    const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
    if (error) throw new Error("Status update failed");

    await supabase.from("order_events").insert({ order_id: orderId, status });

    const customerEmail = (order.customer as { email?: string } | null)?.email ?? "";
    if (customerEmail && ["paid", "confirmed", "dispatched", "delivered", "cancelled"].includes(status)) {
      const summary = status === "paid" && isUpi
        ? "Paid via manual UPI transfer (confirmed by seller)."
        : undefined;
      await sendOrderEmail({
        to: customerEmail,
        orderNumber: order.order_number as string,
        status: status as EmailStatus,
        paidSummary: summary,
      });
    }

    return jsonResponse(200, { ok: true, status });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});