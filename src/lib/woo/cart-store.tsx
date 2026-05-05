import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CART_STORAGE_KEY, FREE_SHIPPING_THRESHOLD } from "./config";
import type { CartItem } from "./types";

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  freeShippingThreshold: number;
  freeShippingProgress: number; // 0-1
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  updateQuantity: (productId: string, variantSummary: string | undefined, quantity: number) => void;
  removeItem: (productId: string, variantSummary: string | undefined) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const sameLine = (
  a: CartItem,
  b: { productId: string; variationId?: string; variantSummary?: string },
) =>
  a.productId === b.productId &&
  (a.variationId ?? "") === (b.variationId ?? "") &&
  (a.variantSummary ?? "") === (b.variantSummary ?? "");

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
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

  const addItem: CartContextValue["addItem"] = useCallback((incoming) => {
    const qty = incoming.quantity ?? 1;
    setItems((prev) => {
      const idx = prev.findIndex((i) => sameLine(i, incoming));
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { ...incoming, quantity: qty }];
    });
    setIsOpen(true);
  }, []);

  const updateQuantity: CartContextValue["updateQuantity"] = useCallback(
    (productId, variantSummary, quantity) => {
      setItems((prev) =>
        prev
          .map((i) =>
            sameLine(i, { productId, variantSummary }) ? { ...i, quantity: Math.max(0, quantity) } : i,
          )
          .filter((i) => i.quantity > 0),
      );
    },
    [],
  );

  const removeItem: CartContextValue["removeItem"] = useCallback((productId, variantSummary) => {
    setItems((prev) => prev.filter((i) => !sameLine(i, { productId, variantSummary })));
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const freeShippingProgress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);
    return {
      items,
      count,
      subtotal,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      freeShippingProgress,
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