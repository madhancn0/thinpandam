import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { hmacSha256Hex, safeEqual } from "../_shared/crypto.ts";
import { getRazorpayCredentials } from "../_shared/razorpay.ts";
import { sendOrderEmail } from "../_shared/email.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const body = (await req.json()) as {
      orderNumber?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (
      !body.orderNumber ||
      !body.razorpay_order_id ||
      !body.razorpay_payment_id ||
      !body.razorpay_signature
    ) {
      return jsonResponse(400, { error: "Missing required fields" });
    }

    const supabase = getSupabase();

    const { data: order, error: fetchErr } = await supabase
      .from("orders")
      .select("id, razorpay_order_id, status, order_number, customer")
      .eq("order_number", body.orderNumber)
      .maybeSingle();

    if (fetchErr || !order) return jsonResponse(404, { error: "Order not found" });

    // Always verify against the server-held Razorpay order ID (never trust client).
    const rzOrderId = order.razorpay_order_id as string | null;
    if (!rzOrderId || rzOrderId !== body.razorpay_order_id) {
      return jsonResponse(400, { error: "Razorpay order mismatch" });
    }

    const { keySecret } = getRazorpayCredentials();
    const expected = await hmacSha256Hex(keySecret, `${rzOrderId}|${body.razorpay_payment_id}`);
    if (!safeEqual(expected, body.razorpay_signature)) {
      return jsonResponse(400, { error: "Signature verification failed" });
    }

    // Mark as paid. The webhook for payment.captured is the authoritative source
    // of truth, but this fast UX confirmation covers the happy path.
    if (order.status === "created" || order.status === "failed") {
      await supabase
        .from("orders")
        .update({
          status: "paid",
          razorpay_payment_id: body.razorpay_payment_id,
          razorpay_signature: body.razorpay_signature,
          paid_at: new Date().toISOString(),
        })
        .eq("id", order.id);

      await supabase.from("order_events").insert({ order_id: order.id, status: "paid" });

      const customerEmail = (order.customer as { email?: string } | null)?.email ?? "";
      const summary = "Paid via Razorpay (UPI / card).";
      await sendOrderEmail({
        to: customerEmail,
        orderNumber: order.order_number as string,
        status: "paid",
        paidSummary: summary,
      });
      await sendOrderEmail({
        to: Deno.env.get("SELLER_EMAIL"),
        orderNumber: order.order_number as string,
        status: "paid",
        paidSummary: summary,
      });
    }

    return jsonResponse(200, {
      ok: true,
      orderNumber: body.orderNumber,
      status: "paid",
    });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});