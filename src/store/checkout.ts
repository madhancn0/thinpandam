import { create } from "zustand";
import type { CartItem, CustomerDetails } from "../utils/order";
import { generateOrderId } from "../utils/order";

interface CheckoutState {
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  isLoginOpen: boolean;
  orderId: string;
  customer: CustomerDetails | null;
  items: CartItem[];
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: (customer: CustomerDetails, items: CartItem[], subtotal: number) => void;
  closeCheckout: () => void;
  resetOrder: () => void;
  openLogin: () => void;
  closeLogin: () => void;
}

export const useCheckoutStore = create<CheckoutState>((set) => ({
  isCartOpen: false,
  isCheckoutOpen: false,
  isLoginOpen: false,
  orderId: "",
  customer: null,
  items: [],
  subtotal: 0,
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  openCheckout: (customer, items, subtotal) =>
    set({
      isCartOpen: false,
      isCheckoutOpen: true,
      orderId: generateOrderId(),
      customer,
      items,
      subtotal,
    }),
  closeCheckout: () => set({ isCheckoutOpen: false }),
  resetOrder: () =>
    set({ orderId: "", customer: null, items: [], subtotal: 0, isCheckoutOpen: false }),
  openLogin: () => set({ isLoginOpen: true }),
  closeLogin: () => set({ isLoginOpen: false }),
}));
