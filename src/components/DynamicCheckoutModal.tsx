import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import confetti from "canvas-confetti";
import {
  X,
  Copy,
  Check,
  Smartphone,
  Wallet,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { useCheckoutStore } from "../store/checkout";
import { useCartStore } from "../store/cart";
import {
  generateUpiUri,
  generateWhatsAppOrderUrl,
  formatINR,
} from "../utils/order";
import { STORE_CONFIG } from "../config/store";

const APP_DEEPLINKS = [
  { name: "GPay", upi: "tez://upi/pay" },
  { name: "PhonePe", upi: "phonepe://pay" },
  { name: "Paytm", upi: "paytmmp://pay" },
  { name: "CRED", upi: "credpay://upi/pay" },
];

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-full border border-terracotta-300 bg-white px-3 py-1.5 text-xs font-semibold text-terracotta-700 hover:bg-terracotta-100 transition-colors"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied!" : label}
    </button>
  );
}

export default function DynamicCheckoutModal() {
  const isOpen = useCheckoutStore((s) => s.isCheckoutOpen);
  const closeCheckout = useCheckoutStore((s) => s.closeCheckout);
  const resetOrder = useCheckoutStore((s) => s.resetOrder);
  const orderId = useCheckoutStore((s) => s.orderId);
  const customer = useCheckoutStore((s) => s.customer);
  const items = useCheckoutStore((s) => s.items);
  const subtotal = useCheckoutStore((s) => s.subtotal);
  const clearCart = useCartStore((s) => s.clearCart);

  const [utr, setUtr] = useState("");
  const [doing] = useState(false);

  if (!isOpen || !customer) return null;

  const upiUri = generateUpiUri(subtotal, orderId);

  const handleSendWhatsApp = () => {
    const url = generateWhatsAppOrderUrl(orderId, customer, items, subtotal, utr || undefined);
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, zIndex: 9999 });
    clearCart();
    resetOrder();
    window.open(url, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-cocoa-900/60" onClick={closeCheckout} />
      <div className="relative min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-cream shadow-2xl animate-pop-in overflow-hidden">
          {/* Header */}
          <div className="bg-terracotta-600 text-cream px-5 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-terracotta-100">Order ID</p>
                <p className="text-2xl font-extrabold">{orderId}</p>
              </div>
              <button
                onClick={closeCheckout}
                className="h-9 w-9 rounded-full bg-cream/20 hover:bg-cream/30 flex items-center justify-center"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span>Amount Payable</span>
              <span className="text-lg font-bold">{formatINR(subtotal)}</span>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* QR code */}
            <div className="flex flex-col items-center bg-white rounded-2xl border border-terracotta-100 p-4">
              <QRCodeSVG value={upiUri} size={200} level="M" fgColor="#331f12" />
              <p className="mt-3 text-sm font-semibold text-cocoa-900">
                Scan with any UPI app to pay
              </p>
              <p className="text-xs text-cocoa-800/60 text-center">
                Amount {formatINR(subtotal)} and Order ID {orderId} are pre-filled in the QR.
              </p>
            </div>

            {/* Deep links */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-800/70 mb-2 flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-terracotta-600" /> Quick Pay on Mobile
              </p>
              <div className="grid grid-cols-4 gap-2">
                {APP_DEEPLINKS.map((app) => (
                  <a
                    key={app.name}
                    href={app.upi}
                    className="flex flex-col items-center gap-1 rounded-xl border border-terracotta-200 bg-white py-2.5 hover:bg-terracotta-50 transition-colors"
                  >
                    <Wallet className="h-5 w-5 text-terracotta-600" />
                    <span className="text-[11px] font-semibold text-cocoa-900">{app.name}</span>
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-cocoa-800/70 mb-1.5">
                UPI Ref / UTR Number (optional but recommended)
              </label>
              <input
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="e.g. 123456789012 (from your UPI app)"
                className="w-full rounded-xl border border-terracotta-200 px-3 py-2.5 text-sm bg-white outline-none focus:border-terracotta-500"
              />
              <p className="mt-1.5 text-xs text-cocoa-800/60 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> You can also pay now and
                share the UTR for faster verification.
              </p>
            </div>

            {/* Primary CTA */}
            <button
              onClick={handleSendWhatsApp}
              disabled={doing}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-green-600 text-white px-6 py-3.5 font-bold hover:bg-green-700 transition-colors disabled:opacity-60"
            >
              <MessageCircle className="h-5 w-5" /> Verify &amp; Send Order on WhatsApp 📲
            </button>
            <p className="text-center text-xs text-cocoa-800/60">
              Tapping above opens WhatsApp with all your order &amp; payment details pre-filled for
              the seller to confirm.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
