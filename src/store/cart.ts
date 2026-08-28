import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRODUCTS, type Product, type WeightOption } from "../data/products";
import type { CartItem } from "../utils/order";

interface CartState {
  items: CartItem[];
  addItem: (product: Product, option: WeightOption, quantity?: number) => void;
  removeItem: (productId: string, selectedWeight: string) => void;
  updateQuantity: (productId: string, selectedWeight: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, option, quantity = 1) => {
        const existing = get().items.find(
          (i) => i.productId === product.id && i.selectedWeight === option.weight
        );
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.productId === product.id && i.selectedWeight === option.weight
                ? { ...i, quantity: i.quantity + quantity }
                : i
            ),
          });
        } else {
          set({
            items: [
              ...get().items,
              {
                productId: product.id,
                name: product.name,
                selectedWeight: option.weight,
                price: option.price,
                quantity,
              },
            ],
          });
        }
      },
      removeItem: (productId, selectedWeight) =>
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.selectedWeight === selectedWeight)
          ),
        }),
      updateQuantity: (productId, selectedWeight, quantity) =>
        set({
          items: get().items
            .map((i) =>
              i.productId === productId && i.selectedWeight === selectedWeight
                ? { ...i, quantity: Math.max(1, quantity) }
                : i
            )
            .filter((i) => i.quantity > 0),
        }),
      clearCart: () => set({ items: [] }),
    }),
    { name: "thinpandam-cart" }
  )
);

export { PRODUCTS };
export type { Product, WeightOption };
