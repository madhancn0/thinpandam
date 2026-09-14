export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

export function getRazorpayCredentials(): RazorpayCredentials {
  const keyId = Deno.env.get("RAZORPAY_KEY_ID") ?? "";
  const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET") ?? "";
  if (!keyId || !keySecret) {
    throw new Error("RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not configured");
  }
  return { keyId, keySecret };
}

function basicAuthHeader(keyId: string, keySecret: string): string {
  return "Basic " + btoa(`${keyId}:${keySecret}`);
}

export async function razorpayCreateOrder(
  amountPaise: number,
  receipt: string,
  notes: Record<string, string>
): Promise<{ id: string; amount: number; status: string }> {
  const { keyId, keySecret } = getRazorpayCredentials();
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: basicAuthHeader(keyId, keySecret),
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes,
      payment_capture: 1,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Razorpay order creation failed: ${JSON.stringify(data)}`);
  }
  return data;
}

export async function razorpayFetchPayment(paymentId: string): Promise<{ status: string }> {
  const { keyId, keySecret } = getRazorpayCredentials();
  const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
    headers: { Authorization: basicAuthHeader(keyId, keySecret) },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Razorpay payment fetch failed: ${JSON.stringify(data)}`);
  }
  return data;
}