import { ShieldCheck, CookingPot, HeartHandshake } from "lucide-react";
import { STORE_CONFIG } from "../config/store";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-teal-900">
      <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-mint-400/20 blur-3xl" />
      <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="max-w-6xl mx-auto px-4 py-14 sm:py-20 grid md:grid-cols-2 gap-12 items-center relative">
        <div className="animate-pop-in">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 text-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/20">
            <CookingPot className="h-4 w-4 text-mint-300" /> Homemade & Fresh
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold text-white leading-tight">
            Traditional Tamil <span className="text-mint-300">Snacks &amp; Sweets</span> the way
            Grandma made them
          </h1>
          <p className="mt-4 text-teal-100/85 text-lg">
            {STORE_CONFIG.tagline} — crafted in small batches with wood-pressed oils, pure cow
            ghee, and authentic grandmother recipes.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-full bg-mint-400 text-ink-900 px-6 py-3 font-semibold hover:bg-mint-300 transition-colors"
            >
              Shop Our Delights
            </a>
            <a
              href="#why"
              className="inline-flex items-center gap-2 rounded-full border-2 border-mint-300/60 text-teal-50 px-6 py-3 font-semibold hover:bg-white/10 transition-colors"
            >
              Why Thinpandam
            </a>
          </div>

          <div className="mt-8 flex items-center gap-4 text-sm text-teal-100/80">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-mint-300" /> Zero Additives
            </span>
            <span className="inline-flex items-center gap-1.5">
              <HeartHandshake className="h-4 w-4 text-mint-300" /> Guest Checkout
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="rounded-3xl bg-white p-3 shadow-2xl shadow-black/30 ring-1 ring-white/20">
            <div className="rounded-2xl overflow-hidden">
              <img
                src="images/poster-banner.jpg"
                alt="Thinpandam — Traditional Tamil snacks and sweets"
                className="w-full h-auto object-contain"
                loading="eager"
              />
            </div>
          </div>
          <div className="absolute -bottom-4 -left-4 rounded-2xl bg-mint-400 text-ink-900 px-4 py-2 text-sm font-bold shadow-lg">
            No Artificial Ingredients
          </div>
        </div>
      </div>
    </section>
  );
}