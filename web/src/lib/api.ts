import type { WatchConfig } from "@/lib/catalog";

/**
 * Client for the Chronos .NET API. When NEXT_PUBLIC_API_URL is unset the app
 * runs in client-only mode: optimistic catalog pricing, no server round-trips.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const apiEnabled = API_URL.length > 0;

export interface QuoteLine {
  component: string;
  option: string;
  label: string;
  price: number;
}

export interface Quote {
  basePrice: number;
  lines: QuoteLine[];
  total: number;
}

export interface CartResponse {
  orderId: string;
  quote: Quote;
  reservedUntil: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? `API ${response.status}`);
  }
  return response.json();
}

export const fetchCatalog = () => request<unknown>("/api/catalog");

export const requestQuote = (config: WatchConfig) =>
  request<Quote>("/api/quote", { method: "POST", body: JSON.stringify(config) });

export const reserveConfiguration = (config: WatchConfig) =>
  request<CartResponse>("/api/cart", {
    method: "POST",
    body: JSON.stringify({ configuration: config }),
  });
