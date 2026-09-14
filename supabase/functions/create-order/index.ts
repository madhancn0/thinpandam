import { corsPreflight, jsonResponse } from "../_shared/cors.ts";
import { getSupabase } from "../_shared/supabase.ts";
import { razorpayCreateOrder } from "../_shared/razorpay.ts";

interface ItemInput {
  productId: string;
  name: string;
  selectedWeight: string;
  quantity: number;
}

interface CustomerInput {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  landmark?: string;
  pincode: string;
  city: string;
  notes?: string;
}

const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^\d{6}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return corsPreflight();

  try {
    const body = (await req.json()) as {
      orderNumber?: string;
      customer?: CustomerInput;
      items?: ItemInput[];
      paymentMethod?: "razorpay" | "upi";
    };

    const paymentMethod = body.paymentMethod === "upi" ? "upi" : "razorpay";
    const orderNumber = body.orderNumber?.trim() ?? "";
    const customer = body.customer;
    const items = body.items;

    if (!/^TP-\d{4}-\d{4}$/.test(orderNumber)) {
      return jsonResponse(400, { error: "Invalid order number" });
    }
    if (!customer || !customer.fullName || !PHONE_RE.test(customer.phone)) {
      return jsonResponse(400, { error: "Valid customer name and 10-digit phone required" });
    }
    if (!customer.address || !customer.city || !PINCODE_RE.test(customer.pincode)) {
      return jsonResponse(400, { error: "Valid delivery address, city and 6-digit pincode required" });
    }
    if (!items || items.length === 0) {
      return jsonResponse(400, { error: "Cart is empty" });
    }

    const supabase = getSupabase();

    // Server-side price validation: recompute amounts from the catalogue.
    const productIds = [...new Set(items.map((i) => i.productId))];
    const { data: products, error: catalogError } = await supabase
      .from("products")
      .select("id, name, options")
      .in("id", productIds);

    if (catalogError) throw new Error("Catalogue lookup failed");
    if (!products || products.length === 0) {
      return jsonResponse(400, { error: "Unknown product in cart" });
    }

    const catalog = new Map((products as { id: string; name: string; options: { weight: string; price_paise: number }[] }[]).map((p) => [p.id, p]));

    let subtotalPaise = 0;
    const validatedItems: unknown[] = [];
    for (const item of items) {
      const product = catalog.get(item.productId);
      if (!product) return jsonResponse(400, { error: "Unknown product in cart" });
      const option = product.options.find((o) => o.weight === item.selectedWeight);
      if (!option) return jsonResponse(400, { error: `Unknown weight for ${product.name}` });
      const quantity = Math.floor(Number(item.quantity));
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
        return jsonResponse(400, { error: "Invalid quantity" });
      }
      subtotalPaise += option.price_paise * quantity;
      validatedItems.push({
        productId: product.id,
        name: product.name,
        selectedWeight: item.selectedWeight,
        price_paise: option.price_paise,
        quantity,
      });
    }
    if (subtotalPaise <= 0) return jsonResponse(400, { error: "Invalid subtotal" });

    const { data: order, error: insertError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer,
        items: validatedItems,
        subtotal_paise: subtotalPaise,
        status: "created",
        payment_method: paymentMethod,
      })
      .select("id, order_number, status, subtotal_paise, payment_method")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return jsonResponse(409, { error: "Order number already used. Please try again." });
      }
      throw new Error(`Could not create order: ${insertError.message}`);
    }

    await supabase.from("order_events").insert({ order_id: order.id, status: "created" });

    if (paymentMethod === "razorpay") {
      const rzOrder = await razorpayCreateOrder(subtotalPaise, orderNumber, {
        order_number: orderNumber,
      });
      await supabase.from("orders").update({ razorpay_order_id: rzOrder.id }).eq("id", order.id);
      return jsonResponse(200, {
        orderNumber,
        status: order.status,
        subtotalPaise,
        paymentMethod,
        razorpayOrderId: rzOrder.id,
        razorpayKeyId: Deno.env.get("RAZORPAY_KEY_ID") ?? "",
      });
    }

    return jsonResponse(200, {
      orderNumber,
      status: order.status,
      subtotalPaise,
      paymentMethod,
    });
  } catch (e) {
    return jsonResponse(500, { error: (e as Error).message });
  }
});