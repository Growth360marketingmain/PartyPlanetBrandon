import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CART_STORAGE_KEY } from "./config";
import type { CartItem } from "./types";
import { toast } from "sonner";

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  /** lineKey comes from cartLineKey(item). */
  updateQuantity: (lineKey: string, quantity: number) => void;
  removeItem: (lineKey: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * Stable identity for a cart line: product, variation, variant summary and
 * every customization choice. Two bouquets with different colors/add-ons get
 * different keys and therefore stay separate lines; identical ones merge.
 */
export const cartLineKey = (i: {
  productId: string;
  variationId?: string;
  variantSummary?: string;
  customizations?: Array<{ key?: string; label?: string; value?: string }>;
}): string => {
  const custom = (i.customizations ?? [])
    .map((c) => `${c?.key ?? c?.label ?? ""}=${c?.value ?? ""}`)
    .sort()
    .join("|");
  return [i.productId, i.variationId ?? "", i.variantSummary ?? "", custom].join("::");
};

const sanitizeStoredCart = (value: unknown): CartItem[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw): CartItem | null => {
      if (raw == null || typeof raw !== "object") return null;
      const item = raw as Partial<CartItem>;
      const productId = String(item.productId ?? item.variationId ?? "");
      const price = Number(item.price ?? 0);
      if (!productId || !Number.isFinite(price)) return null;
      return {
        productId,
        variationId: item.variationId ? String(item.variationId) : undefined,
        slug: typeof item.slug === "string" ? item.slug : productId,
        name: String(item.name ?? "Item"),
        image: typeof item.image === "string" ? item.image : "",
        price,
        quantity: Math.max(1, Math.floor(Number(item.quantity ?? 1))),
        variantSummary: item.variantSummary ? String(item.variantSummary) : undefined,
        maxStock: typeof item.maxStock === "number" ? item.maxStock : undefined,
        customizations: Array.isArray(item.customizations) ? item.customizations : undefined,
        eligibleForLocalDelivery: Boolean(item.eligibleForLocalDelivery),
        category: typeof item.category === "string" ? item.category : undefined,
        categorySlugs: Array.isArray(item.categorySlugs) ? item.categorySlugs : undefined,
      };
    })
    .filter((item): item is CartItem => item !== null);
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      return raw ? sanitizeStoredCart(JSON.parse(raw)) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore quota */
    }
  }, [items]);

  // Cross-tab sync: if the shopper edits the cart in another tab (e.g. picks
  // an inflation option or finishes customizing a bouquet on the PDP), refresh
  // this tab's cart so the checkout blocker summary clears without a reload.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CART_STORAGE_KEY) return;
      try {
        const next = e.newValue ? sanitizeStoredCart(JSON.parse(e.newValue)) : [];
        setItems((prev) => {
          // Skip if identical to avoid a needless re-render loop.
          if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
          return next;
        });
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem: CartContextValue["addItem"] = useCallback((incoming) => {
    const qty = incoming.quantity ?? 1;
    const cap = typeof incoming.maxStock === "number" && incoming.maxStock >= 0
      ? incoming.maxStock
      : undefined;
    setItems((prev) => {
      const key = cartLineKey(incoming);
      const idx = prev.findIndex((i) => cartLineKey(i) === key);
      if (idx >= 0) {
        const next = [...prev];
        const merged = next[idx].quantity + qty;
        const limit = cap ?? next[idx].maxStock;
        next[idx] = {
          ...next[idx],
          maxStock: cap ?? next[idx].maxStock,
          quantity: limit != null ? Math.min(limit, merged) : merged,
        };
        return next;
      }
      const startQty = cap != null ? Math.min(cap, qty) : qty;
      if (startQty <= 0) return prev;
      return [...prev, { ...incoming, quantity: startQty }];
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("pp:added-to-cart"));
    }
    // Mobile-first feedback: show a lightweight mini-cart toast instead of
    // auto-opening the full cart drawer (which is jarring on phones).
    // Desktop users still get a quick toast and can click "View cart".
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)").matches;
    toast.success(`Added to cart — ${incoming.name}`, {
      description: `$${incoming.price.toFixed(2)}`,
      duration: 3200,
      action: {
        label: "View cart",
        onClick: () => setIsOpen(true),
      },
    });
    if (!isCoarsePointer) {
      // Keep legacy desktop UX: open the drawer for fast checkout.
      setIsOpen(true);
    }
  }, []);

  const updateQuantity: CartContextValue["updateQuantity"] = useCallback(
    (lineKey, quantity) => {
      setItems((prev) =>
        prev
          .map((i) => {
            if (cartLineKey(i) !== lineKey) return i;
            const clamped = Math.max(0, quantity);
            const capped = i.maxStock != null ? Math.min(i.maxStock, clamped) : clamped;
            return { ...i, quantity: capped };
          })
          .filter((i) => i.quantity > 0),
      );
    },
    [],
  );

  const removeItem: CartContextValue["removeItem"] = useCallback((lineKey) => {
    setItems((prev) => prev.filter((i) => cartLineKey(i) !== lineKey));
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    return {
      items,
      count,
      subtotal,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      toggle: () => setIsOpen((v) => !v),
      addItem,
      updateQuantity,
      removeItem,
      clear: () => setItems([]),
    };
  }, [items, isOpen, addItem, updateQuantity, removeItem]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
};