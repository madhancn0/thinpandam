import { useState } from "react";
import { X, UserRound, LogOut } from "lucide-react";
import { useCheckoutStore } from "../store/checkout";
import { useProfileStore, isLoggedIn } from "../store/profile";

export default function LoginModal() {
  const isOpen = useCheckoutStore((s) => s.isLoginOpen);
  const closeLogin = useCheckoutStore((s) => s.closeLogin);
  const profile = useProfileStore();
  const saveProfile = useProfileStore((s) => s.saveProfile);
  const clearProfile = useProfileStore((s) => s.clearProfile);

  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone,
    email: profile.email,
    address: profile.address,
    landmark: profile.landmark,
    pincode: profile.pincode,
    city: profile.city,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const setField = (field: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim()))
      e.phone = "Enter a valid 10-digit mobile number";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()))
      e.email = "Enter a valid email address";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    saveProfile(form);
    closeLogin();
  };

  const handleSignOut = () => {
    clearProfile();
    closeLogin();
  };

  const inputClass = (field: string) =>
    `w-full rounded-xl border px-3 py-2.5 text-sm bg-white outline-none transition-colors ${
      errors[field]
        ? "border-red-400 focus:border-red-500"
        : "border-teal-200 focus:border-teal-500"
    }`;

  const errorText = (field: string) =>
    errors[field] ? <p className="mt-1 text-xs text-red-600">{errors[field]}</p> : null;

  const signedIn = isLoggedIn(profile);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-900/50" onClick={closeLogin} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-cream shadow-2xl flex flex-col animate-pop-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-teal-100">
          <h2 className="text-lg font-bold text-ink-900 flex items-center gap-2">
            <UserRound className="h-5 w-5 text-teal-600" />
            {signedIn ? "Your Profile" : "Login / Save Details"}
          </h2>
          <button
            onClick={closeLogin}
            className="h-9 w-9 rounded-full hover:bg-teal-100 flex items-center justify-center text-ink-800"
            aria-label="Close login"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
          {signedIn && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 flex items-center gap-3">
              <span className="h-10 w-10 rounded-full bg-teal-600 text-cream flex items-center justify-center font-bold">
                {profile.name.trim().charAt(0).toUpperCase()}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink-900 text-sm truncate">{profile.name}</p>
                <p className="text-xs text-teal-700 truncate">{profile.phone}</p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 rounded-full border border-teal-300 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          )}

          <p className="text-xs text-ink-800/60 -mb-1">
            Saved details will auto-fill your checkout on this device.
          </p>

          <div>
            <input
              type="text"
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              className={inputClass("name")}
            />
            {errorText("name")}
          </div>
          <div>
            <input
              type="tel"
              placeholder="Mobile Number (10-digit) *"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value.replace(/\D/g, ""))}
              className={inputClass("phone")}
            />
            {errorText("phone")}
          </div>
          <div>
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className={inputClass("email")}
            />
            {errorText("email")}
          </div>
          <div>
            <textarea
              placeholder="Delivery Address"
              value={form.address}
              onChange={(e) => setField("address", e.target.value)}
              className={inputClass("address")}
              rows={2}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Landmark (optional)"
              value={form.landmark}
              onChange={(e) => setField("landmark", e.target.value)}
              className={inputClass("landmark")}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
                className={inputClass("city")}
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Pincode"
                value={form.pincode}
                onChange={(e) => setField("pincode", e.target.value.replace(/\D/g, ""))}
                className={inputClass("pincode")}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 text-cream px-6 py-3.5 font-bold hover:bg-teal-700 transition-colors"
          >
            <UserRound className="h-5 w-5" /> {signedIn ? "Update Details" : "Login & Save Details"}
          </button>
        </form>
      </div>
    </div>
  );
}