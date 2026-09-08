import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "../data/products";
import { useCartStore } from "../store/cart";
import { formatINR } from "../utils/order";

function ProductArt({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const images = product.images;

  return (
    <div>
      <div className="h-44 rounded-2xl overflow-hidden">
        <img
          src={images[active]}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
          key={images[active]}
        />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2">
          {images.map((src, idx) => (
            <button
              key={src}
              onClick={() => setActive(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`h-12 w-12 rounded-lg overflow-hidden border-2 transition-colors ${
                idx === active ? "border-teal-600" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  const option = product.options[selectedIdx];

  const handleAdd = () => {
    addItem(product, option, qty);
    setQty(1);
  };

  return (
    <div className="flex flex-col rounded-3xl bg-cream border border-teal-100 shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
      <div className="relative p-4">
        <ProductArt product={product} />
        {product.badge && (
          <span className="absolute top-6 left-6 rounded-full bg-mint-500 text-ink-900 text-xs font-bold px-3 py-1">
            {product.badge}
          </span>
        )}
        {product.tags.length > 0 && (
          <span className="absolute bottom-14 left-6 rounded-full bg-ink-900/80 text-cream text-[10px] px-2.5 py-1">
            {product.tags[0]}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-ink-900">{product.name}</h3>
        <p className="text-xs text-teal-700 font-medium">{product.tamilName}</p>
        <p className="mt-2 text-sm text-ink-800/75 flex-1">{product.description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {product.options.map((opt, idx) => (
            <button
              key={opt.weight}
              onClick={() => {
                setSelectedIdx(idx);
                setQty(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                idx === selectedIdx
                  ? "bg-teal-600 border-teal-600 text-cream"
                  : "border-teal-300 text-teal-700 hover:bg-teal-100"
              }`}
            >
              {opt.weight} · {formatINR(opt.price)}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="h-8 w-8 rounded-full border border-teal-300 text-teal-700 flex items-center justify-center hover:bg-teal-100"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-bold text-ink-900">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="h-8 w-8 rounded-full border border-teal-300 text-teal-700 flex items-center justify-center hover:bg-teal-100"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={handleAdd}
            className="inline-flex items-center gap-2 rounded-full bg-teal-600 text-cream px-4 py-2 text-sm font-semibold hover:bg-teal-700 transition-colors"
          >
            <ShoppingBag className="h-4 w-4" /> Add · {formatINR(option.price * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
