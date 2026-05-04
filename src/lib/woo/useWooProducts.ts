import { useEffect, useState } from "react";

export type WooProduct = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  on_sale: boolean;
  is_in_stock: boolean;
  short_description?: string;
  prices: {
    price: string;
    regular_price: string;
    sale_price: string;
    currency_minor_unit: number;
    currency_symbol: string;
    price_range?: { min_amount: string; max_amount: string } | null;
  } | null;
  images: Array<{ src: string; alt?: string }>;
  average_rating?: string;
  review_count?: number;
  categories?: Array<{ id: number; name: string; slug: string }>;
};

type State = {
  products: WooProduct[];
  loading: boolean;
  error: string | null;
};

const cache = new Map<string, WooProduct[]>();

/**
 * Fetch up to `perPage` products for a given Woo category slug.
 * Results are memoised in-module so re-mounts and tab switches are instant.
 */
export type WooQueryOpts = {
  category?: string;
  /** Editorial slug (fan-out across multiple Woo aliases). */
  editorial?: string;
  /** When editorial="uncategorized", scope to a section by keyword rules. */
  editorialFor?: string;
  perPage?: number;
};

export function useWooProducts(
  categoryOrOpts?: string | WooQueryOpts,
  perPageArg = 10,
): State {
  const opts: WooQueryOpts =
    typeof categoryOrOpts === "string" || categoryOrOpts == null
      ? { category: categoryOrOpts as string | undefined, perPage: perPageArg }
      : { perPage: perPageArg, ...categoryOrOpts };
  const { category, editorial, editorialFor, perPage = 10 } = opts;
  const key = `${editorial ?? ""}|${editorialFor ?? ""}|${category ?? ""}|${perPage}`;
  const [state, setState] = useState<State>(() => ({
    products: cache.get(key) ?? [],
    loading: !cache.has(key),
    error: null,
  }));

  useEffect(() => {
    if (cache.has(key)) {
      setState({ products: cache.get(key)!, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    (async () => {
      try {
        const params = new URLSearchParams();
        if (editorial) params.set("editorial", editorial);
        if (editorialFor) params.set("editorial_for", editorialFor);
        if (category) params.set("category", category);
        params.set("per_page", String(perPage));
        const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/woo-products`;
        const res = await fetch(`${base}?${params.toString()}`, {
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        });
        if (cancelled) return;
        if (!res.ok) throw new Error(`woo-products ${res.status}`);
        const data = await res.json();
        const products: WooProduct[] = Array.isArray(data?.products) ? data.products : [];
        cache.set(key, products);
        setState({ products, loading: false, error: null });
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Failed to load products";
        setState({ products: [], loading: false, error: message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [key, category, editorial, editorialFor, perPage]);

  return state;
}

/** Convert a Woo Store API minor-unit string to a display string like "$3.99". */
export function formatWooPrice(p: WooProduct["prices"]): string {
  if (!p) return "";
  const minor = Math.max(0, p.currency_minor_unit ?? 2);
  const symbol = p.currency_symbol || "$";
  const toMajor = (raw: string) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return "";
    return (n / 10 ** minor).toLocaleString("en-US", {
      minimumFractionDigits: minor,
      maximumFractionDigits: minor,
    });
  };
  if (p.price_range) {
    return `${symbol}${toMajor(p.price_range.min_amount)} – ${symbol}${toMajor(p.price_range.max_amount)}`;
  }
  return `${symbol}${toMajor(p.price)}`;
}