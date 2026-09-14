import type { CartItem, CustomerDetails } from "../utils/order";

export type OrderStatus =
  | "created"
  | "paid"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed";

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "created",
  "paid",
  "confirmed",
  "dispatched",
  "delivered",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  created: "Order Placed",
  paid: "Payment Received",
  confirmed: "Order Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Payment Failed",
};

export type PaymentMethod = "razorpay" | "upi";

export interface CreateOrderInput {
  orderNumber: string;
  customer: CustomerDetails;
  items: CartItem[];
  paymentMethod: PaymentMethod;
}

export interface CreateOrderResponse {
  orderNumber: string;
  status: OrderStatus;
  subtotalPaise: number;
  paymentMethod: PaymentMethod;
  razorpayOrderId?: string;
  razorpayKeyId?: string;
}

export interface VerifyPaymentInput {
  orderNumber: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface TrackOrderEvent {
  status: OrderStatus;
  created_at: string;
}

export interface TrackOrderResponse {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotalPaise: number;
  items: CartItem[];
  customerName: string;
  createdAt: string;
  paidAt: string | null;
  events: TrackOrderEvent[];
}

export interface AdminOrder {
  id: string;
  order_number: string;
  customer: CustomerDetails;
  items: CartItem[];
  subtotal_paise: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  created_at: string;
  updated_at: string;
}