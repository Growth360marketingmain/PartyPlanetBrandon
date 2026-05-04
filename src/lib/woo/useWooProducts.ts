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
  categories?: Array<{
    id: number;
    name: string;
    slug: string;
    parent?: number;
    path?: string;
    lineage?: Array<{ id: number; name: string; slug: string }>;
  }>;
  primary_category?: {
    id: number;
    name: string;
    slug: string;
    path: string;
    lineage?: Array<{ id: number; name: string; slug: string }>;
  } | null;
  category_ids?: number[];
  category_slugs?: string[];
  category_names?: string[];
  category_paths?: string[];
  category_lineages?: Array<Array<{ id: number; name: string; slug: string }>>;
};

type State = {
  products: WooProduct[];
  loading: boolean;
  error: string | null;
  fallback: boolean;
};

type WooProductsResponse = {
  products?: WooProduct[];
  error?: string;
  fallback?: boolean;
  stale?: boolean;
};

const cache = new Map<string, WooProduct[]>();

export type WooQueryOpts = {
  category?: string;
  editorial?: string;
  editorialFor?: string;
  slug?: string;
  perPage?: number;
  includeChildren?: boolean;
};

export function useWooProducts(
  categoryOrOpts?: string | WooQueryOpts,
  perPageArg = 10,
): State {
  const opts: WooQueryOpts =
    typeof categoryOrOpts === "string" || categoryOrOpts == null
      ? { category: categoryOrOpts as string | undefined, perPage: perPageArg }
      : { perPage: perPageArg, ...categoryOrOpts };
  const { category, editorial, editorialFor, slug, perPage = 10, includeChildren = false } = opts;
  const key = `${editorial ?? ""}|${editorialFor ?? ""}|${category ?? ""}|${slug ?? ""}|${includeChildren ? "ic" : ""}|${perPage}`;
  const [state, setState] = useState<State>(() => ({
    products: cache.get(key) ?? [],
    loading: !cache.has(key),
    error: null,
    fallback: false,
  }));

  useEffect(() => {
    if (cache.has(key)) {
      setState({ products: cache.get(key)!, loading: false, error: null, fallback: false });
      return;
    }

    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null, fallback: false }));

    (async () => {
      try {
        const params = new URLSearchParams();
        if (editorial) params.set("editorial", editorial);
        if (editorialFor) params.set("editorial_for", editorialFor);
        if (category) params.set("category", category);
        if (slug) params.set("slug", slug);
        if (includeChildren) params.set("include_children", "1");
        params.set("per_page", String(perPage));
        const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/woo-products`;
        const res = await fetch(`${base}?${params.toString()}`, {
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        });
        if (cancelled) return;

        const data: WooProductsResponse = await res.json().catch(() => ({}));
        const products: WooProduct[] = Array.isArray(data?.products) ? data.products : [];
        if (products.length > 0) {
          cache.set(key, products);
        }

        const hasHardFailure = !res.ok && !data?.fallback;
        if (hasHardFailure) {
          throw new Error(data?.error || `woo-products ${res.status}`);
        }

        setState({
          products,
          loading: false,
          error: data?.fallback ? null : null,
          fallback: Boolean(data?.fallback),
        });
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Failed to load products";
        setState({ products: [], loading: false, error: message, fallback: false });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [key, category, editorial, editorialFor, slug, perPage, includeChildren]);

  return state;
}

export function useWooProductBySlug(slug: string | undefined) {
  const state = useWooProducts({ slug, perPage: 1 });
  return { product: state.products[0] ?? null, loading: state.loading, error: state.error };
}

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
