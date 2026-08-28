import { PRODUCTS } from "../store/cart";
import ProductCard from "./ProductCard";

export default function ProductGrid() {
  return (
    <section id="products" className="py-16 bg-cream">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-terracotta-600">
            Our Homemade Delights
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-cocoa-900">
            Fresh from our kitchen to your table
          </h2>
          <p className="mt-2 text-cocoa-800/70 max-w-xl mx-auto">
            Pick your pack size, adjust quantity, and add to cart. No login needed — just order
            and pay by UPI.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
