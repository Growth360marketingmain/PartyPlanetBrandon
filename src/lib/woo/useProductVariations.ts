import { useEffect, useState } from "react";

export type VariationOption = {
  id: number;
  sku: string | null;
  attributes: Record<string, string>;
  price: number;
  salePrice?: number;
  inStock: boolean;
  stockQuantity?: number | null;
  image: string | null;
};

export type VariationAttribute = { name: string; options: string[] };

export type VariationsState = {
  attributes: VariationAttribute[];
  variations: VariationOption[];
  loading: boolean;
  error: string | null;
};

const CACHE = new Map<string, Omit<VariationsState, "loading" | "error">>();

export function useProductVariations(productId: string | number | undefined): VariationsState {
  const [state, setState] = useState<VariationsState>({
    attributes: [],
    variations: [],
    loading: !!productId,
    error: null,
  });

  useEffect(() => {
    if (!productId) {
      setState({ attributes: [], variations: [], loading: false, error: null });
      return;
    }
    const key = String(productId);
    let cancelled = false;
    const load = async (useCache: boolean) => {
      if (useCache) {
        const cached = CACHE.get(key);
        if (cached) {
          setState({ ...cached, loading: false, error: null });
          return;
        }
      }
      setState((s) => ({
        attributes: s.attributes,
        variations: s.variations,
        loading: s.variations.length === 0,
        error: null,
      }));
      try {
        const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/product-variations`;
        const res = await fetch(`${base}?product_id=${encodeURIComponent(key)}`, {
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        const next = {
          attributes: Array.isArray(data?.attributes) ? data.attributes : [],
          variations: Array.isArray(data?.variations) ? data.variations : [],
        };
        CACHE.set(key, next);
        setState({ ...next, loading: false, error: data?.error ?? null });
      } catch (err) {
        if (cancelled) return;
        setState((s) => ({ attributes: s.attributes, variations: s.variations, loading: false, error: err instanceof Error ? err.message : "Failed" }));
      }
    };
    load(true);
    // Refresh on realtime invalidation and every 30s so variant stock/price
    // stay live even without a socket connection.
    const refresh = () => { CACHE.delete(key); load(false); };
    window.addEventListener("storefront:invalidate", refresh);
    const poll = window.setInterval(refresh, 30_000);
    return () => {
      cancelled = true;
      window.removeEventListener("storefront:invalidate", refresh);
      window.clearInterval(poll);
    };
  }, [productId]);

  return state;
}

/** Pick the variation that matches all selected attribute values. */
export function findMatchingVariation(
  variations: VariationOption[],
  selected: Record<string, string>,
): VariationOption | null {
  if (variations.length === 0) return null;
  const keys = Object.keys(selected).filter((k) => selected[k]);
  if (keys.length === 0) return null;
  const match = variations.find((v) =>
    keys.every((k) => (v.attributes[k] ?? "").toLowerCase() === selected[k].toLowerCase()),
  );
  return match ?? null;
}