import { useState } from "react";
import { X, Minus, Plus, Trash2, ShoppingBag, CreditCard, UserRound } from "lucide-react";
import { useCartStore } from "../store/cart";
import { useCheckoutStore } from "../store/checkout";
import { useProfileStore } from "../store/profile";
import { formatINR, type CustomerDetails } from "../utils/order";

const EMPTY_CUSTOMER: CustomerDetails = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  landmark: "",
  pincode: "",
  city: "",
  notes: "",
};

const profileToCustomer = (p: {
  name: string;
  phone: string;
  email: string;
  address: string;
  landmark: string;
  pincode: string;
  city: string;
}): CustomerDetails => ({
  fullName: p.name,
  phone: p.phone,
  email: p.email,
  address: p.address,
  landmark: p.landmark,
  pincode: p.pincode,
  city: p.city,
  notes: "",
});

export default function CartDrawer() {
  const isOpen = useCheckoutStore((s) => s.isCartOpen);
  const closeCart = useCheckoutStore((s) => s.closeCart);
  const openCheckout = useCheckoutStore((s) => s.openCheckout);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const profile = useProfileStore();
  const hasSavedDetails = Boolean(profile.name && profile.phone);

  const [customer, setCustomer] = useState<CustomerDetails>(() =>
    hasSavedDetails ? profileToCustomer(profile) : EMPTY_CUSTOMER
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const setField = (field: keyof CustomerDetails, value: string) =>
    setCustomer((c) => ({ ...c, [field]: value }));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!customer.fullName.trim()) e.fullName = "Name is required";
    if (!/^[6-9]\d{9}$/.test(customer.phone.trim()))
      e.phone = "Enter a valid 10-digit mobile number";
    if (!customer.address.trim()) e.address = "Address is required";
    if (!/^\d{6}$/.test(customer.pincode.trim()))
      e.pincode = "Enter a valid 6-digit pincode";
    if (!customer.city.trim()) e.city = "City is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;
    openCheckout(customer, items, subtotal);
  };

  const inputClass = (field: string) =>
    `w-full rounded-xl border px-3 py-2.5 text-sm bg-white outline-none transition-colors ${
      errors[field]
        ? "border-red-400 focus:border-red-500"
        : "border-teal-200 focus:border-teal-500"
    }`;

  const errorText = (field: string) =>
    errors[field] ? (
      <p className="mt-1 text-xs text-red-600">{errors[field]}</p>
    ) : null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-900/50" onClick={closeCart} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-cream shadow-2xl flex flex-col animate-pop-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-teal-100">
          <h2 className="text-lg font-bold text-ink-900 flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-teal-600" /> Your Cart
          </h2>
          <button
            onClick={closeCart}
            className="h-9 w-9 rounded-full hover:bg-teal-100 flex items-center justify-center text-ink-800"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="text-center py-16 text-ink-800/60">
              <p className="text-5xl mb-3">🛒</p>
              <p className="font-semibold">Your cart is empty</p>
              <p className="text-sm mt-1">Add some freshly made snacks to get started.</p>
            </div>
          ) : (
            <>
              {/* Items list */}
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.selectedWeight}`}
                    className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-white p-3"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-ink-900 text-sm">{item.name}</p>
                      <p className="text-xs text-teal-700">{item.selectedWeight}</p>
                      <p className="text-sm font-bold text-ink-900 mt-1">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button
                        onClick={() => removeItem(item.productId, item.selectedWeight)}
                        className="text-teal-600 hover:text-teal-800"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.selectedWeight,
                              item.quantity - 1
                            )
                          }
                          className="h-7 w-7 rounded-full border border-teal-300 flex items-center justify-center text-teal-700"
                          aria-label="Decrease"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold text-ink-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.selectedWeight,
                              item.quantity + 1
                            )
                          }
                          className="h-7 w-7 rounded-full border border-teal-300 flex items-center justify-center text-teal-700"
                          aria-label="Increase"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-right font-bold text-ink-900">
                Subtotal: <span className="text-teal-700">{formatINR(subtotal)}</span>
              </p>

              {/* Guest checkout form */}
              <form onSubmit={handleProceed} className="mt-5 space-y-3">
                <h3 className="font-bold text-ink-900 text-sm">Delivery Details (Guest)</h3>
                {hasSavedDetails && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(profileToCustomer(profile));
                      setErrors({});
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100 transition-colors"
                  >
                    <UserRound className="h-3.5 w-3.5" /> Auto-fill with saved details
                  </button>
                )}
                <div>
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={customer.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    className={inputClass("fullName")}
                  />
                  {errorText("fullName")}
                </div>
                <div>
                  <input
                    type="tel"
                    placeholder="Mobile Number (10-digit) *"
                    value={customer.phone}
                    onChange={(e) => setField("phone", e.target.value.replace(/\D/g, ""))}
                    className={inputClass("phone")}
                  />
                  {errorText("phone")}
                </div>
                <div>
                  <input
                    type="email"
                    placeholder="Email Address (optional)"
                    value={customer.email}
                    onChange={(e) => setField("email", e.target.value)}
                    className={inputClass("email")}
                  />
                </div>
                <div>
                  <textarea
                    placeholder="Full Delivery Address *"
                    value={customer.address}
                    onChange={(e) => setField("address", e.target.value)}
                    className={inputClass("address")}
                    rows={2}
                  />
                  {errorText("address")}
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Landmark (optional)"
                    value={customer.landmark}
                    onChange={(e) => setField("landmark", e.target.value)}
                    className={inputClass("landmark")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="City *"
                      value={customer.city}
                      onChange={(e) => setField("city", e.target.value)}
                      className={inputClass("city")}
                    />
                    {errorText("city")}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Pincode *"
                      value={customer.pincode}
                      onChange={(e) => setField("pincode", e.target.value.replace(/\D/g, ""))}
                      className={inputClass("pincode")}
                    />
                    {errorText("pincode")}
                  </div>
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Order notes (optional)"
                    value={customer.notes}
                    onChange={(e) => setField("notes", e.target.value)}
                    className={inputClass("notes")}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-mint-500 text-ink-900 px-6 py-3.5 font-bold hover:bg-mint-400 transition-colors"
                >
                  <CreditCard className="h-5 w-5" /> Proceed to Payment · {formatINR(subtotal)}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
