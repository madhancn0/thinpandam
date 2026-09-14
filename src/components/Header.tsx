import { ShoppingBag, Leaf, UserRound } from "lucide-react";
import { useCartStore } from "../store/cart";
import { useCheckoutStore } from "../store/checkout";
import { useProfileStore, isLoggedIn } from "../store/profile";
import { STORE_CONFIG } from "../config/store";

export default function Header() {
  const items = useCartStore((s) => s.items);
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const openCart = useCheckoutStore((s) => s.openCart);
  const openLogin = useCheckoutStore((s) => s.openLogin);
  const profile = useProfileStore();
  const signedIn = isLoggedIn(profile);

  return (
    <header className="sticky top-0 z-40 bg-cream/90 backdrop-blur border-b border-teal-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2">
          <span className="h-10 w-10 rounded-full bg-teal-600 flex items-center justify-center text-cream">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-left leading-tight">
            <span className="block font-extrabold text-lg text-teal-700">
              Thinpandam
            </span>
            <span className="block text-[10px] text-ink-800/70 tracking-wide hidden sm:block">
              {STORE_CONFIG.tagline}
            </span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-800">
          <a href="#products" className="hover:text-teal-600 transition-colors">
            Our Delights
          </a>
          <a href="#why" className="hover:text-teal-600 transition-colors">
            Why Us
          </a>
          <a href="#/track" className="hover:text-teal-600 transition-colors">
            Track Order
          </a>
        </nav>

        <button
          onClick={openLogin}
          className="hidden sm:inline-flex items-center gap-2 rounded-full border border-teal-600 text-teal-700 px-4 py-2 text-sm font-semibold hover:bg-teal-100 transition-colors"
        >
          {signedIn ? (
            <>
              <UserRound className="h-4 w-4" />
              <span className="max-w-[96px] truncate">Hi, {profile.name.trim().split(" ")[0]}</span>
            </>
          ) : (
            <>
              <UserRound className="h-4 w-4" />
              <span>Login</span>
            </>
          )}
        </button>

        <button
          onClick={openCart}
          className="relative flex items-center gap-2 rounded-full bg-teal-600 text-cream px-4 py-2 text-sm font-semibold hover:bg-teal-700 transition-colors"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Cart</span>
          {totalQuantity > 0 && (
            <span className="absolute -top-2 -right-2 h-5 min-w-[20px] px-1 rounded-full bg-mint-500 text-ink-900 text-xs font-bold flex items-center justify-center">
              {totalQuantity}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
