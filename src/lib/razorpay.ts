declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

export interface RazorpayCheckout {
  open: () => void;
  on: (event: string, cb: (resp: unknown) => void) => void;
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface OpenRazorpayCheckoutOptions {
  key: string;
  orderId: string;
  amountInPaise: number;
  name: string;
  description?: string;
  prefillName?: string;
  prefillEmail?: string;
  prefillContact?: string;
  themeColor: string;
  handler: (resp: RazorpayPaymentResponse) => void;
  onDismiss?: () => void;
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (scriptPromise) return scriptPromise;
  if (window.Razorpay) return Promise.resolve();

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay-checkout]");
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.dataset.razorpayCheckout = "true";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load Razorpay Checkout. Please check your connection."));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

export async function openRazorpayCheckout(options: OpenRazorpayCheckoutOptions): Promise<void> {
  await loadRazorpayScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Razorpay Checkout is unavailable");

  const rzp = new Razorpay({
    key: options.key,
    amount: options.amountInPaise,
    currency: "INR",
    name: options.name,
    description: options.description,
    order_id: options.orderId,
    prefill: {
      name: options.prefillName,
      email: options.prefillEmail,
      contact: options.prefillContact,
    },
    notes: {},
    theme: { color: options.themeColor },
    handler: (resp: RazorpayPaymentResponse) => options.handler(resp),
    modal: { ondismiss: options.onDismiss },
  });
  rzp.open();
}