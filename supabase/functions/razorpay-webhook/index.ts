import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { hmacSha256Hex, safeEqual } from "../_shared/crypto.ts";
import { sendOrderEmail } from "../_shared/email.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET") ?? "";
  if (!webhookSecret) return jsonResponse(500, { error: "Webhook not configured" });

  // IMPORTANT: verify the signature against the RAW body bytes.
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const expected = await hmacSha256Hex(webhookSecret, rawBody);
  if (!safeEqual(expected, signature)) {
    return jsonResponse(400, { error: "Invalid webhook signature" });
  }

  const event = JSON.parse(rawBody) as {
    id: string;
    event: string;
    payload?: {
      payment?: { entity?: { id: string; order_id?: string; status?: string } };
      order?: { entity?: { id: string } };
    };
  };

  const supabase = getSupabase();

  // Idempotency: ack duplicates immediately, even ones that raced.
  const { error: seenError } = await supabase
    .from("razorpay_webhook_events")
    .insert({ event_id: event.id });
  if (seenError) {
    return jsonResponse(200, { ok: true, duplicate: true });
  }

  const rzOrderId =
    event.payload?.payment?.entity?.order_id ?? event.payload?.order?.entity?.id;

  if (!rzOrderId) {
    return jsonResponse(200, { ok: true });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, order_number, customer")
    .eq("razorpay_order_id", rzOrderId)
    .maybeSingle();

  if (!order) {
    return jsonResponse(200, { ok: true });
  }

  const paymentId = event.payload?.payment?.entity?.id ?? null;

  if (event.event === "payment.captured") {
    if (order.status === "created" || order.status === "failed" || order.status === "paid") {
      // Only move to paid (never downgrade a later status like "delivered").
      const desired = "paid";
      if (order.status === "created" || order.status === "failed") {
        await supabase
          .from("orders")
          .update({
            status: desired,
            razorpay_payment_id: paymentId,
            paid_at: new Date().toISOString(),
          })
          .eq("id", order.id);
        await supabase.from("order_events").insert({ order_id: order.id, status: desired });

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
    }
  } else if (event.event === "payment.failed") {
    if (order.status === "created") {
      await supabase.from("orders").update({ status: "failed" }).eq("id", order.id);
      await supabase.from("order_events").insert({ order_id: order.id, status: "failed" });

      const customerEmail = (order.customer as { email?: string } | null)?.email ?? "";
      await sendOrderEmail({
        to: customerEmail,
        orderNumber: order.order_number as string,
        status: "failed",
      });
    }
  }

  // Ack fast; Razorpay retries non-2xx for up to 24h.
  return jsonResponse(200, { ok: true });
});