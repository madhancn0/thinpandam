import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import confetti from "canvas-confetti";
import {
  X,
  Copy,
  Check,
  Smartphone,
  Wallet,
  CreditCard,
  Banknote,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  CircleCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { useCheckoutStore } from "../store/checkout";
import { useCartStore } from "../store/cart";
import {
  generateSellerReminderUrl,
  generateUpiUri,
  generateWhatsAppOrderUrl,
  formatINR,
  formatPaise,
} from "../utils/order";
import { STORE_CONFIG } from "../config/store";
import { isBackendConfigured } from "../config/supabase";
import { createOrder, verifyRazorpayPayment } from "../lib/api";
import { openRazorpayCheckout } from "../lib/razorpay";
import type { PaymentMethod } from "../types/order";

type View = "method" | "manual" | "paying" | "success";

const APP_DEEPLINKS = [
  { name: "GPay", upi: "tez://upi/pay" },
  { name: "PhonePe", upi: "phonepe://pay" },
  { name: "Paytm", upi: "paytmmp://pay" },
  { name: "CRED", upi: "credpay://upi/pay" },
];

const STATUS_HINT: Record<PaymentMethod, string> = {
  razorpay: "Payment Received",
  upi: "Order Placed",
};

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
    }
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-full border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 transition-colors"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied!" : label}
    </button>
  );
}

export default function DynamicCheckoutModal() {
  const isOpen = useCheckoutStore((s) => s.isCheckoutOpen);
  const closeCheckout = useCheckoutStore((s) => s.closeCheckout);
  const orderId = useCheckoutStore((s) => s.orderId);
  const customer = useCheckoutStore((s) => s.customer);
  const items = useCheckoutStore((s) => s.items);
  const subtotal = useCheckoutStore((s) => s.subtotal);
  const clearCart = useCartStore((s) => s.clearCart);

  const [view, setView] = useState<View>("method");
  const [utr, setUtr] = useState("");
  const [doing, setDoing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{
    paymentMethod: PaymentMethod;
    paymentId?: string;
  } | null>(null);

  if (!isOpen || !customer) return null;

  const subtotalPaise = Math.round(subtotal * 100);
  const upiUri = generateUpiUri(subtotal, orderId);

  const fireConfetti = () =>
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, zIndex: 9999 });

  const resetView = () => {
    setView("method");
    setUtr("");
    setDoing(false);
    setError("");
    setSuccess(null);
  };

  const handleClose = () => {
    closeCheckout();
    resetView();
  };

  const handleRazorpayPay = async () => {
    if (!isBackendConfigured()) {
      setError("Online payments are not configured yet. Please use the manual UPI option.");
      return;
    }
    setError("");
    setDoing(true);
    try {
      const res = await createOrder({
        orderNumber: orderId,
        customer,
        items,
        paymentMethod: "razorpay",
      });
      if (!res.razorpayOrderId || !res.razorpayKeyId) {
        throw new Error("Payment gateway is not configured. Use manual UPI for now.");
      }
      await openRazorpayCheckout({
        key: res.razorpayKeyId,
        orderId: res.razorpayOrderId,
        amountInPaise: res.subtotalPaise,
        name: STORE_CONFIG.storeName,
        description: `Order ${orderId}`,
        prefillName: customer.fullName,
        prefillEmail: customer.email,
        prefillContact: customer.phone,
        themeColor: "#0f766e",
        handler: (resp) => {
          void handleRazorpaySuccess(resp.razorpay_order_id, resp.razorpay_payment_id, resp.razorpay_signature);
        },
        onDismiss: () => setDoing(false),
      });
      setDoing(false);
    } catch (e) {
      setDoing(false);
      setError((e as Error).message);
    }
  };

  const handleRazorpaySuccess = async (
    rzOrderId: string,
    paymentId: string,
    signature: string
  ) => {
    setView("paying");
    try {
      await verifyRazorpayPayment({
        orderNumber: orderId,
        razorpay_order_id: rzOrderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      });
    } catch {
      // The webhook is the source of truth; show success regardless.
    }
    fireConfetti();
    clearCart();
    setSuccess({ paymentMethod: "razorpay", paymentId });
    setView("success");
  };

  const handleSendWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = generateWhatsAppOrderUrl(orderId, customer, items, subtotal, utr || undefined);
    fireConfetti();
    clearCart();
    setSuccess({ paymentMethod: "upi" });
    setView("success");
    window.open(url, "_blank");
    try {
      await createOrder({ orderNumber: orderId, customer, items, paymentMethod: "upi" });
    } catch {
      setError("Your order was sent on WhatsApp, but could not be saved for online tracking.");
    }
  };

  const trackOrderHref = `#/track?order=${encodeURIComponent(orderId)}`;

  const sharedHeader = (
    <div className="bg-teal-600 text-cream px-5 py-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-teal-100">Order ID</p>
          <p className="text-2xl font-extrabold">{orderId}</p>
        </div>
        <button
          onClick={handleClose}
          className="h-9 w-9 rounded-full bg-cream/20 hover:bg-cream/30 flex items-center justify-center"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      {success ? null : (
        <div className="mt-2 flex items-center justify-between text-sm">
          <span>Amount Payable</span>
          <span className="text-lg font-bold">{formatINR(subtotal)}</span>
        </div>
      )}
    </div>
  );

  const renderMethod = () => (
    <>
      <div className="p-5 space-y-4">
        {!isBackendConfigured() && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Online payments are not yet configured. You can still pay manually via UPI scan
              below.
            </span>
          </div>
        )}

        <button
          onClick={() => void handleRazorpayPay()}
          disabled={doing}
          className="w-full flex items-center gap-4 rounded-2xl border-2 border-teal-600 bg-teal-50 p-4 text-left hover:bg-teal-100 transition-colors disabled:opacity-60"
        >
          <span className="h-12 w-12 rounded-full bg-teal-600 text-cream flex items-center justify-center shrink-0">
            <CreditCard className="h-6 w-6" />
          </span>
          <span className="flex-1">
            <span className="block font-bold text-ink-900">Pay online via UPI / Cards</span>
            <span className="block text-xs text-ink-800/70">
              Instant &amp; secure · GPay, PhonePe, Paytm, cards, netbanking
            </span>
          </span>
          {doing ? (
            <LoaderCircle className="h-5 w-5 animate-spin text-teal-600" />
          ) : (
            <ArrowRight className="h-5 w-5 text-teal-600" />
          )}
        </button>

        <button
          onClick={() => {
            setView("manual");
            setError("");
          }}
          className="w-full flex items-center gap-4 rounded-2xl border border-teal-200 bg-white p-4 text-left hover:bg-teal-50 transition-colors"
        >
          <span className="h-12 w-12 rounded-full bg-mint-500 text-ink-900 flex items-center justify-center shrink-0">
            <Banknote className="h-6 w-6" />
          </span>
          <span className="flex-1">
            <span className="block font-bold text-ink-900">Pay manually via UPI Scan</span>
            <span className="block text-xs text-ink-800/70">
              Scan the QR with your UPI app, then confirm on WhatsApp
            </span>
          </span>
          <ArrowRight className="h-5 w-5 text-mint-500" />
        </button>

        {error && (
          <p className="text-center text-sm text-red-600 flex items-center justify-center gap-1">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
        <p className="text-center text-xs text-ink-800/60">
          Fully secure · Payments processed by Razorpay / UPI. Your order gets an ID you can track
          anytime.
        </p>
      </div>
    </>
  );

  const renderManual = () => (
    <form onSubmit={(e) => void handleSendWhatsApp(e)} className="p-5 space-y-4">
      {/* QR code */}
      <div className="flex flex-col items-center bg-white rounded-2xl border border-teal-100 p-4">
        <QRCodeSVG value={upiUri} size={200} level="M" fgColor="#0b2c31" />
        <p className="mt-3 text-sm font-semibold text-ink-900">Scan with any UPI app to pay</p>
        <p className="text-xs text-ink-800/60 text-center">
          Amount {formatINR(subtotal)} and Order ID {orderId} are pre-filled in the QR.
        </p>
      </div>

      {/* Deep links */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-800/70 mb-2 flex items-center gap-1.5">
          <Smartphone className="h-4 w-4 text-teal-600" /> Quick Pay on Mobile
        </p>
        <div className="grid grid-cols-4 gap-2">
          {APP_DEEPLINKS.map((app) => (
            <a
              key={app.name}
              href={app.upi}
              className="flex flex-col items-center gap-1 rounded-xl border border-teal-200 bg-white py-2.5 hover:bg-teal-50 transition-colors"
            >
              <Wallet className="h-5 w-5 text-teal-600" />
              <span className="text-[11px] font-semibold text-ink-900">{app.name}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Copyable info */}
      <div className="flex flex-wrap gap-2">
        <CopyButton value={STORE_CONFIG.upiId} label="Copy UPI ID" />
        <CopyButton value={orderId} label="Copy Order ID" />
        <CopyButton value={upiUri} label="Copy UPI Link" />
      </div>

      {/* UTR input */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-ink-800/70 mb-1.5">
          UPI Ref / UTR Number (optional but recommended)
        </label>
        <input
          type="text"
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
          placeholder="e.g. 123456789012 (from your UPI app)"
          className="w-full rounded-xl border border-teal-200 px-3 py-2.5 text-sm bg-white outline-none focus:border-teal-500"
        />
        <p className="mt-1.5 text-xs text-ink-800/60 flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> You can also pay now and share the
          UTR for faster verification.
        </p>
      </div>

      {error && (
        <p className="text-center text-sm text-red-600 flex items-center justify-center gap-1">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      {/* Primary CTA */}
      <button
        type="submit"
        disabled={doing}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-green-600 text-white px-6 py-3.5 font-bold hover:bg-green-700 transition-colors disabled:opacity-60"
      >
        <MessageCircle className="h-5 w-5" /> Verify &amp; Send Order on WhatsApp
      </button>
      <p className="text-center text-xs text-ink-800/60">
        Opens WhatsApp with all your order &amp; payment details pre-filled for the seller to
        confirm.
      </p>

      <button
        type="button"
        onClick={() => setView("method")}
        className="w-full text-center text-sm font-semibold text-teal-700 hover:underline"
      >
        ← Back to payment options
      </button>
    </form>
  );

  const renderPaying = () => (
    <div className="p-10 flex flex-col items-center gap-4">
      <LoaderCircle className="h-12 w-12 animate-spin text-teal-600" />
      <p className="font-semibold text-ink-900">Verifying your payment…</p>
      <p className="text-xs text-ink-800/60">Please wait, this usually takes a few seconds.</p>
    </div>
  );

  const renderSuccess = () => (
    <div className="p-5 space-y-4 text-center">
      <div className="flex justify-center pt-2">
        <span className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
          <CircleCheck className="h-9 w-9 text-green-600" />
        </span>
      </div>
      <div>
        <h3 className="text-xl font-extrabold text-ink-900">Order Placed 🎉</h3>
        <p className="text-sm text-ink-800/70 mt-1">
          {success?.paymentMethod === "razorpay"
            ? `Payment received · ${formatPaise(subtotalPaise)}`
            : `Your order was sent on WhatsApp · ${formatINR(subtotal)}`}
        </p>
      </div>

      <div className="rounded-2xl border border-teal-100 bg-white p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-ink-800/60">Order ID</span>
          <span className="font-bold text-ink-900">{orderId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider text-ink-800/60">Status</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
            {success ? STATUS_HINT[success.paymentMethod] : ""}
          </span>
        </div>
        <div className="flex justify-center pt-1">
          <CopyButton value={orderId} label="Copy Order ID" />
        </div>
      </div>

      <p className="text-xs text-ink-800/60">
        You can track this order anytime using your Order ID and phone number.
      </p>

      {customer.email ? (
        <p className="text-xs text-ink-800/50">
          {success?.paymentMethod === "razorpay"
            ? `A confirmation email is on its way to ${customer.email}.`
            : `Order updates will be emailed to ${customer.email} once your payment is confirmed.`}
        </p>
      ) : null}

      <div className="space-y-2">
        <a
          href={trackOrderHref}
          onClick={handleClose}
          className="block w-full rounded-full bg-teal-600 text-cream px-6 py-3.5 font-bold text-center hover:bg-teal-700 transition-colors"
        >
          Track this order
        </a>
        {success?.paymentMethod === "razorpay" && (
          <a
            href={generateSellerReminderUrl(orderId, subtotal, success.paymentId)}
            target="_blank"
            rel="noreferrer"
            className="block w-full rounded-full border border-teal-300 bg-white text-teal-700 px-6 py-3 font-semibold text-center hover:bg-teal-50 transition-colors"
          >
            Send order summary on WhatsApp
          </a>
        )}
        <button
          onClick={handleClose}
          className="w-full text-center text-sm font-semibold text-ink-800/70 hover:text-teal-700"
        >
          Close
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-900/60" onClick={handleClose} />
      <div className="relative min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-cream shadow-2xl animate-pop-in overflow-hidden">
          {sharedHeader}
          {view === "manual" ? (
            renderManual()
          ) : view === "paying" ? (
            renderPaying()
          ) : view === "success" ? (
            renderSuccess()
          ) : (
            renderMethod()
          )}
        </div>
      </div>
    </div>
  );
}