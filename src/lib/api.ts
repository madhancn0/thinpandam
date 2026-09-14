import { SUPABASE_CONFIG } from "../config/supabase";
import type {
  AdminOrder,
  CreateOrderInput,
  CreateOrderResponse,
  OrderStatus,
  TrackOrderResponse,
  VerifyPaymentInput,
} from "../types/order";

const BASE = `${SUPABASE_CONFIG.projectUrl}/functions/v1`;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function call<T>(
  fn: string,
  init?: {
    method?: string;
    body?: unknown;
    adminToken?: string;
    query?: Record<string, string>;
  }
): Promise<T> {
  const query = init?.query
    ? `?${new URLSearchParams(init.query).toString()}`
    : "";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: SUPABASE_CONFIG.anonKey,
    Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
  };
  if (init?.adminToken) headers["x-admin-token"] = init.adminToken;

  const res = await fetch(`${BASE}/${fn}${query}`, {
    method: init?.method ?? "POST",
    headers,
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });

  const data = (await res.json().catch(() => null)) as
    | ({ error?: string } & Record<string, unknown>)
    | null;

  if (!res.ok) {
    throw new ApiError(data?.error ?? `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export const createOrder = (input: CreateOrderInput): Promise<CreateOrderResponse> =>
  call<CreateOrderResponse>("create-order", { body: input });

export const verifyRazorpayPayment = (input: VerifyPaymentInput): Promise<{ ok: boolean }> =>
  call<{ ok: boolean }>("verify-payment", { body: input });

export const trackOrder = (
  orderNumber: string,
  phone: string
): Promise<TrackOrderResponse> =>
  call<TrackOrderResponse>("get-order", { body: { orderNumber, phone } });

export const adminLogin = (passcode: string): Promise<{ token: string; expiresAt: string }> =>
  call<{ token: string; expiresAt: string }>("admin-login", { body: { passcode } });

export const adminFetchOrders = (
  adminToken: string,
  status: OrderStatus | "all" = "all"
): Promise<{ orders: AdminOrder[] }> =>
  call<{ orders: AdminOrder[] }>("admin-orders", {
    adminToken,
    query: { status },
  });

export const adminUpdateStatus = (
  adminToken: string,
  orderId: string,
  status: OrderStatus
): Promise<{ ok: boolean; status: OrderStatus }> =>
  call<{ ok: boolean; status: OrderStatus }>("admin-update-status", {
    adminToken,
    body: { orderId, status },
  });