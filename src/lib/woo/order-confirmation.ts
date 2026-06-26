export interface StoredOrder {
  reference: string;
  placedAt: string;
  fulfillment: "pickup" | "delivery" | "shipping";
  contact: { firstName: string; lastName: string; email: string; phone: string };
  shipping?: { address1: string; address2?: string; city: string; state: string; postcode: string };
  pickup?: { date: string; time: string };
  delivery?: { date: string; time: string };
  notes?: string;
  items: Array<{ name: string; quantity: number; price: number; image?: string; variantSummary?: string }>;
  subtotal: number;
  discount: number;
  couponCode?: string;
  fee: number;
  total: number;
}

const STORAGE_KEY = "pp-last-order-v1";

export const saveLastOrder = (order: StoredOrder) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {
    /* ignore */
  }
};

export const readLastOrder = (): StoredOrder | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredOrder;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
};