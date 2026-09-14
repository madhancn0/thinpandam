import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const body = (await req.json()) as { orderNumber?: string; phone?: string };
    const orderNumber = body.orderNumber?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";

    if (!/^TP-\d{4}-\d{4}$/.test(orderNumber)) {
      return jsonResponse(400, { error: "Enter a valid order ID (TP-XXXX-XXXX)" });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return jsonResponse(400, { error: "Enter a valid 10-digit mobile number" });
    }

    const supabase = getSupabase();

    const { data: order } = await supabase
      .from("orders")
      .select(
        "id, order_number, customer, items, subtotal_paise, status, payment_method, paid_at, created_at"
      )
      .eq("order_number", orderNumber)
      .maybeSingle();

    // Same response whether order missing or phone mismatched (no enumeration).
    if (!order || (order.customer as { phone: string }).phone !== phone) {
      return jsonResponse(404, { error: "Order not found. Check your order ID and phone number." });
    }

    const { data: events } = await supabase
      .from("order_events")
      .select("status, created_at")
      .eq("order_id", (order as { id: string }).id)
      .order("created_at", { ascending: true });

    return jsonResponse(200, {
      orderNumber: order.order_number,
      status: order.status,
      paymentMethod: order.payment_method,
      subtotalPaise: order.subtotal_paise,
      items: order.items,
      customerName: (order.customer as { fullName: string }).fullName,
      createdAt: order.created_at,
      paidAt: order.paid_at,
      events: events ?? [],
    });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});