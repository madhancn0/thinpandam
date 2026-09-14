import { useState } from "react";
import {
  PackageSearch,
  Search,
  LoaderCircle,
  AlertCircle,
  CircleCheck,
  Truck,
  PackageCheck,
  Clock,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { trackOrder } from "../lib/api";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  type TrackOrderResponse,
} from "../types/order";
import { formatPaise } from "../utils/order";
import { STORE_CONFIG } from "../config/store";

export default function TrackOrder({ initialOrder = "" }: { initialOrder?: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<TrackOrderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await trackOrder(orderNumber.trim(), phone.trim());
      setResult(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const stepTime = (status: string): string | null => {
    const ev = result?.events.find((x) => x.status === status);
    return ev ? new Date(ev.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : null;
  };

  const activeIndex =
    result && ORDER_STATUS_FLOW.includes(result.status)
      ? ORDER_STATUS_FLOW.indexOf(result.status)
      : -1;

  return (
    <section className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="mx-auto h-14 w-14 rounded-full bg-teal-100 flex items-center justify-center">
          <PackageSearch className="h-7 w-7 text-teal-700" />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-ink-900">Track Your Order</h1>
        <p className="text-sm text-ink-800/70 mt-1">
          Enter your Order ID and the mobile number used at checkout.
        </p>
      </div>

      <form
        onSubmit={(e) => void search(e)}
        className="rounded-3xl border border-teal-100 bg-white p-5 shadow-sm space-y-3"
      >
        <div>
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="Order ID (e.g. TP-2608-4821)"
            className="w-full rounded-xl border border-teal-200 px-4 py-3 text-sm bg-white outline-none focus:border-teal-500"
          />
        </div>
        <div>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="10-digit mobile number"
            className="w-full rounded-xl border border-teal-200 px-4 py-3 text-sm bg-white outline-none focus:border-teal-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !orderNumber.trim() || !phone.trim()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 text-cream px-6 py-3 font-bold hover:bg-teal-700 transition-colors disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <Search className="h-5 w-5" />
          )}
          Track Order
        </button>
        {error && (
          <p className="text-sm text-red-600 flex items-center gap-1.5 justify-center">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
      </form>

      {result && (
        <div className="mt-8">
          <div className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-800/60">Order</p>
                <p className="text-xl font-extrabold text-ink-900">{result.orderNumber}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${
                  result.status === "cancelled" || result.status === "failed"
                    ? "bg-red-100 text-red-700"
                    : result.status === "delivered"
                      ? "bg-green-100 text-green-700"
                      : "bg-teal-100 text-teal-800"
                }`}
              >
                {result.status === "cancelled" || result.status === "failed" ? (
                  <AlertCircle className="h-4 w-4" />
                ) : result.status === "delivered" ? (
                  <CircleCheck className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
                {ORDER_STATUS_LABELS[result.status]}
              </span>
            </div>

            {/* Tracking timeline */}
            <div className="mt-6">
              {result.status === "cancelled" || result.status === "failed" ? (
                <div
                  className={`rounded-2xl p-4 text-sm text-center font-semibold ${
                    result.status === "cancelled"
                      ? "bg-amber-50 text-amber-800"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {result.status === "cancelled"
                    ? "This order was cancelled."
                    : "Your payment attempt failed. Please try again or contact us."}
                </div>
              ) : (
                <ol className="relative space-y-0">
                  {ORDER_STATUS_FLOW.map((status, idx) => {
                    const done = idx <= activeIndex;
                    const time = stepTime(status);
                    return (
                      <li key={status} className="flex gap-3 relative pb-5 last:pb-0">
                        {idx < ORDER_STATUS_FLOW.length - 1 && (
                          <span
                            className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${
                              idx < activeIndex ? "bg-teal-500" : "bg-teal-100"
                            }`}
                          />
                        )}
                        <span
                          className={`relative z-10 h-8 w-8 shrink-0 rounded-full flex items-center justify-center ${
                            done ? "bg-teal-600 text-cream" : "bg-cream border-2 border-teal-200 text-teal-300"
                          }`}
                        >
                          {done &&
                            (status === "delivered" ? (
                              <PackageCheck className="h-4 w-4" />
                            ) : status === "dispatched" ? (
                              <Truck className="h-4 w-4" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            ))}
                          {!done && <span className="h-2 w-2 rounded-full bg-teal-200" />}
                        </span>
                        <div className="pt-1">
                          <p
                            className={`text-sm font-bold ${
                              done ? "text-ink-900" : "text-ink-800/50"
                            }`}
                          >
                            {ORDER_STATUS_LABELS[status]}
                          </p>
                          {time && (
                            <p className="text-xs text-teal-700">{time}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {/* Order summary */}
            <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/50 p-4">
              <p className="text-sm font-bold text-ink-900 mb-2">Order Summary</p>
              <ul className="space-y-1.5">
                {result.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.selectedWeight}`}
                    className="flex justify-between text-sm text-ink-800"
                  >
                    <span>
                      {item.name} ({item.selectedWeight}) × {item.quantity}
                    </span>
                    <span className="font-semibold">
                      {formatPaise((item as unknown as { price_paise?: number }).price_paise ?? 0)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 pt-2 border-t border-teal-100 flex justify-between text-sm font-bold text-ink-900">
                <span>Total</span>
                <span className="text-teal-700">{formatPaise(result.subtotalPaise)}</span>
              </div>
              <p className="mt-2 text-xs text-ink-800/60">
                Payment method: {result.paymentMethod === "razorpay" ? "Online (Razorpay)" : "Manual UPI"}
              </p>
            </div>

            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                `Hi, I'd like an update on my order ${result.orderNumber}.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-green-600 text-green-700 px-5 py-2 text-sm font-semibold hover:bg-green-50 transition-colors"
            >
              <MessageCircle className="h-4 w-4" /> Ask for an update on WhatsApp
            </a>
          </div>

          <button
            onClick={() => {
              setResult(null);
              setOrderNumber("");
              setPhone("");
            }}
            className="mt-4 w-full text-center text-sm font-semibold text-teal-700 hover:underline"
          >
            Track another order
          </button>
        </div>
      )}
    </section>
  );
}