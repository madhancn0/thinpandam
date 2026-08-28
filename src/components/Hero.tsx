import { ShieldCheck, CookingPot, HeartHandshake } from "lucide-react";
import { STORE_CONFIG } from "../config/store";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-terracotta-50 via-cream to-turmeric-50">
      <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24 grid md:grid-cols-2 gap-10 items-center">
        <div className="animate-pop-in">
          <p className="inline-flex items-center gap-2 rounded-full bg-turmeric-100 text-turmeric-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            <CookingPot className="h-4 w-4" /> Homemade & Fresh
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold text-cocoa-900 leading-tight">
            Traditional Tamil <span className="text-terracotta-600">Snacks &amp; Sweets</span>{" "}
            the way Grandma made them
          </h1>
          <p className="mt-4 text-cocoa-800/80 text-lg">
            {STORE_CONFIG.tagline} — crafted in small batches with wood-pressed oils, pure cow
            ghee, and authentic grandmother recipes.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-full bg-terracotta-600 text-cream px-6 py-3 font-semibold hover:bg-terracotta-700 transition-colors"
            >
              Shop Our Delights
            </a>
            <a
              href="#why"
              className="inline-flex items-center gap-2 rounded-full border-2 border-terracotta-300 text-terracotta-700 px-6 py-3 font-semibold hover:bg-terracotta-100 transition-colors"
            >
              Why Thinpandam
            </a>
          </div>

          <div className="mt-8 flex items-center gap-4 text-sm text-cocoa-800/70">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-terracotta-600" /> Zero Additives
            </span>
            <span className="inline-flex items-center gap-1.5">
              <HeartHandshake className="h-4 w-4 text-terracotta-600" /> Guest Checkout
            </span>
          </div>
        </div>

        <div className="relative hidden md:block">
          <div className="rounded-3xl bg-sand p-8 flex flex-col items-center justify-center text-center border border-terracotta-100 shadow-inner">
            <p className="text-6xl mb-4">🍘</p>
            <p className="text-sm uppercase tracking-widest text-terracotta-700 font-semibold">
              Make today a little tastier
            </p>
          </div>
          <div className="absolute -bottom-4 -left-4 rounded-2xl bg-turmeric-400 text-cocoa-900 px-4 py-2 text-sm font-bold shadow-lg">
            No Artificial Ingredients
          </div>
        </div>
      </div>
    </section>
  );
}
