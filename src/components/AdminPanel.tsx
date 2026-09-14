import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Package,
  MessageCircle,
  Search,
} from "lucide-react";
import { adminFetchOrders, adminLogin, adminUpdateStatus } from "../lib/api";
import {
  ORDER_STATUS_LABELS,
  type AdminOrder,
  type OrderStatus,
} from "../types/order";
import { formatPaise, generateCustomerChatUrl } from "../utils/order";

const ADMIN_TOKEN_KEY = "thinpandam-admin-token";

const FILTERS: Array<OrderStatus | "all"> = [
  "all",
  "created",
  "paid",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
  "failed",
];

const NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  created: ["cancelled"],
  paid: ["confirmed", "cancelled"],
  confirmed: ["dispatched", "cancelled"],
  dispatched: ["delivered", "cancelled"],
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  created: "bg-ink-900/10 text-ink-800",
  paid: "bg-teal-100 text-teal-800",
  confirmed: "bg-blue-100 text-blue-800",
  dispatched: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-700",
};

function getStoredToken(): string {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function AdminPanel() {
  const [token, setToken] = useState(getStoredToken);
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Record<string, string>>({});

  const logout = () => {
    setToken("");
    setOrders([]);
    try {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      /* ignore */
    }
  };

  const loadOrders = useCallback(
    async (status: OrderStatus | "all" = filter) => {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const res = await adminFetchOrders(token, status);
        setOrders(res.orders);
      } catch (err) {
        if ((err as { status?: number }).status === 401) {
          logout();
          setLoginError("Session expired. Please sign in again.");
        } else {
          setError((err as Error).message);
        }
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token, filter]
  );

  useEffect(() => {
    if (token) void loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await adminLogin(passcode);
      setToken(res.token);
      try {
        localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      } catch {
        /* ignore */
      }
      setPasscode("");
    } catch (err) {
      setLoginError((err as Error).message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setError("");
    try {
      await adminUpdateStatus(token, orderId, status);
      await loadOrders();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const filtered = orders.filter((o) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer.fullName.toLowerCase().includes(q) ||
      o.customer.phone.includes(q)
    );
  });

  if (!token) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-3xl border border-teal-100 bg-white p-8 shadow-sm text-center">
          <span className="mx-auto h-14 w-14 rounded-full bg-teal-100 flex items-center justify-center">
            <ShieldCheck className="h-7 w-7 text-teal-700" />
          </span>
          <h1 className="mt-3 text-xl font-extrabold text-ink-900">Seller Sign In</h1>
          <p className="text-sm text-ink-800/70 mt-1">Enter your admin passcode to view orders.</p>
          <form onSubmit={(e) => void handleLogin(e)} className="mt-5 space-y-3">
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Passcode"
              autoComplete="current-password"
              className="w-full rounded-xl border border-teal-200 px-4 py-3 text-sm bg-white outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              disabled={loginLoading || !passcode}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 text-cream px-6 py-3 font-bold hover:bg-teal-700 transition-colors disabled:opacity-60"
            >
              {loginLoading && <LoaderCircle className="h-5 w-5 animate-spin" />}
              Sign In
            </button>
            {loginError && (
              <p className="text-sm text-red-600 flex items-center gap-1.5 justify-center">
                <AlertCircle className="h-4 w-4" /> {loginError}
              </p>
            )}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900 flex items-center gap-2">
            <Package className="h-6 w-6 text-teal-600" /> Orders Dashboard
          </h1>
          <p className="text-sm text-ink-800/60">{orders.length} orders loaded</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => void loadOrders()}
            className="inline-flex items-center gap-2 rounded-full border border-teal-300 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>

      {/* Filters + search */}
      <div className="mt-5 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex gap-1.5 overflow-x-auto pb-1 flex-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                void loadOrders(f);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === f ? "bg-teal-600 text-cream" : "bg-teal-100 text-teal-800 hover:bg-teal-200"
              }`}
            >
              {f === "all" ? "All" : ORDER_STATUS_LABELS[f]}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-800/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID / name / phone"
            className="w-full md:w-56 rounded-full border border-teal-200 pl-9 pr-3 py-2 text-sm bg-white outline-none focus:border-teal-500"
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 text-red-700 text-sm p-3 flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      {loading ? (
        <div className="mt-10 flex justify-center">
          <LoaderCircle className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 text-center py-12 text-ink-800/60">
          <p className="text-5xl mb-3">📦</p>
          <p className="font-semibold">No orders found</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((order) => {
            const options = [...(NEXT[order.status] ?? [])];
            if (order.status === "created" && order.payment_method === "upi") {
              options.unshift("paid");
            }
            const selected = draft[order.id] ?? "";
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-teal-100 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-ink-900">{order.order_number}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLES[order.status]}`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      <span className="text-[11px] text-ink-800/50">
                        {order.payment_method === "razorpay" ? "Razorpay" : "Manual UPI"}
                      </span>
                    </div>
                    <p className="text-xs text-ink-800/60 mt-0.5">
                      {new Date(order.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <p className="font-bold text-teal-700">{formatPaise(order.subtotal_paise)}</p>
                </div>

                <div className="mt-3 grid md:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-cream border border-teal-100 p-3 text-sm">
                    <p className="font-semibold text-ink-900">{order.customer.fullName}</p>
                    <p className="text-ink-800/70">+91 {order.customer.phone}</p>
                    <p className="text-xs text-ink-800/60 mt-1">
                      {order.customer.address}, {order.customer.landmark ? `${order.customer.landmark}, ` : ""}
                      {order.customer.city} - {order.customer.pincode}
                    </p>
                    {order.customer.notes && (
                      <p className="text-xs italic text-ink-800/60 mt-1">Note: {order.customer.notes}</p>
                    )}
                  </div>
                  <div className="rounded-xl bg-cream border border-teal-100 p-3 text-sm">
                    <ul className="space-y-1">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between text-ink-800">
                          <span>
                            {item.name} ({item.selectedWeight}) × {item.quantity}
                          </span>
                          <span className="font-semibold">
                            {formatPaise((item as unknown as { price_paise?: number }).price_paise ?? 0)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {options.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select
                      value={selected}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, [order.id]: e.target.value }))
                      }
                      className="rounded-xl border border-teal-200 px-3 py-2 text-sm bg-white outline-none focus:border-teal-500"
                    >
                      <option value="">Change status…</option>
                      {options.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={!selected}
                      onClick={() => {
                        void handleStatusChange(order.id, selected as OrderStatus);
                        setDraft((d) => ({ ...d, [order.id]: "" }));
                      }}
                      className="rounded-full bg-teal-600 text-cream px-4 py-2 text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-50"
                    >
                      Save
                    </button>
                    <a
                      href={generateCustomerChatUrl(
                        order.customer.phone,
                        `Hi ${order.customer.fullName}! About your ${order.order_number} order from Thinpandam…`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-green-600 text-green-700 px-4 py-2 text-sm font-semibold hover:bg-green-50 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}