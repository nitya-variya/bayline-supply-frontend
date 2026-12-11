import { fetchWithTimeout } from "./fetchWithTimeout";

const API_URL = import.meta.env.VITE_WORDPRESS_API_URL || "http://bayline-supply.local/wp-json";

export type DeliveryMethod = "standard" | "hot_shot" | "will_call";

export interface OrderLineItemPayload {
  sku: string;
  productId?: number;
  name: string;
  qty: number;
  listPriceCents: number;
  coreChargeCents?: number;
}

export interface OrderReceiptItem {
  sku: string;
  name: string;
  qty: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface OrderReceipt {
  orderId: number;
  orderNumber: string;
  status: string;
  createdAt: string;
  poNumber: string;
  tierApplied: string;
  deliveryMethod: DeliveryMethod | string;
  deliveryLabel: string;
  paymentMethodTitle: string;
  vehicleName: string;
  companyName: string;
  contactName: string;
  email: string;
  subtotalCents: number;
  shippingCents: number;
  coreTotalCents: number;
  totalCents: number;
  items: OrderLineItemPayload[] | OrderReceiptItem[];
}

export async function fetchMyOrders(): Promise<OrderReceipt[]> {
  let res: Response;
  try {
    // credentials: 'include' sends the HttpOnly session cookie so the server
    // knows which customer is requesting their order history.
    res = await fetchWithTimeout(`${API_URL}/bayline/v1/orders`, 6000, {
      method: "GET",
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to load commercial order history.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Failed to load orders (${res.status}).`);
  }

  return Array.isArray(data?.orders) ? (data.orders as OrderReceipt[]) : [];
}

export async function handoffToWooCommerce(
  items: OrderLineItemPayload[],
  target: "cart" | "checkout" = "checkout",
  options: {
    vehicleName?: string;
  } = {}
): Promise<string> {
  const headers = {
    "Content-Type": "application/json",
  };

  let res: Response;
  try {
    res = await fetchWithTimeout(`${API_URL}/bayline/v1/cart/handoff`, 8000, {
      method: "POST",
      headers,
      // credentials: 'include' so the server can read the session cookie and
      // apply the customer's B2B tier to the native WooCommerce checkout.
      credentials: "include",
      body: JSON.stringify({
        items,
        target,
        vehicleName: options.vehicleName || "",
      }),
    });
  } catch {
    throw new Error(
      "Unable to reach the checkout server. Please check your connection and try again."
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.redirectUrl) {
    throw new Error(data?.message || `Checkout handoff failed (${res.status}).`);
  }

  return data.redirectUrl as string;
}
