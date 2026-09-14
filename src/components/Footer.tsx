import { Leaf, MessageCircle } from "lucide-react";
import { STORE_CONFIG } from "../config/store";

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-cream">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-2">
            <span className="h-10 w-10 rounded-full bg-teal-600 flex items-center justify-center">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold">{STORE_CONFIG.storeName}</p>
              <p className="text-sm text-cream/70">{STORE_CONFIG.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <a href="#/track" className="hover:text-mint-400 transition-colors">
              Track Order
            </a>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-mint-500 text-ink-900 px-5 py-2.5 font-semibold hover:bg-mint-400 transition-colors"
            >
              <MessageCircle className="h-4 w-4" /> Chat with us
            </a>
            <a href="#/admin" className="text-cream/50 hover:text-cream/80 transition-colors">
              Seller
            </a>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-cream/10 text-center text-xs text-cream/60">
          © {new Date().getFullYear()} Thinpandam · Made with love &amp; grandma's recipes. Payments
          are processed securely via Razorpay &amp; UPI.
        </div>
      </div>
    </footer>
  );
}
