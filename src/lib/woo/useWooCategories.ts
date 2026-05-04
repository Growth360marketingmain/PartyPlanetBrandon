import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CATALOG, flattenCategories, type Category } from "@/config/catalog";

export type WooCategory = {
  id: number;
  name: string;
  slug: string;
  parent: number;
  count?: number;
};

type State = {
  loading: boolean;
  error: string | null;
  /** Raw Woo categories indexed by slug (lowercase). */
  bySlug: Map<string, WooCategory>;
  /** Editorial slugs missing from Woo. */
  missingInWoo: string[];
  /** Woo slugs with no editorial entry. */
  extraInWoo: string[];
};

const EMPTY: State = {
  loading: true,
  error: null,
  bySlug: new Map(),
  missingInWoo: [],
  extraInWoo: [],
};

let warned = false;

/**
 * Fetch live WooCommerce categories via the woo-categories edge function and
 * cross-reference them against the editorial CATALOG.
 *
 * Hybrid model: CATALOG remains the source of truth for layout/order/hints,
 * but only categories that exist in BOTH render. Mismatches are logged to the
 * console once during dev so taxonomy can be reconciled.
 */
export function useWooCategories(): State {
  const [state, setState] = useState<State>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("woo-categories");
        if (cancelled) return;
        if (error) throw error;

        const cats: WooCategory[] = Array.isArray(data?.categories)
          ? data.categories
          : [];
        const bySlug = new Map<string, WooCategory>();
        for (const c of cats) bySlug.set(c.slug.toLowerCase(), c);

        const editorialSlugs = new Set(
          flattenCategories(CATALOG).map(({ node }) => node.slug.toLowerCase()),
        );
        const wooSlugs = new Set(bySlug.keys());

        const missingInWoo = [...editorialSlugs].filter((s) => !wooSlugs.has(s));
        const extraInWoo = [...wooSlugs].filter((s) => !editorialSlugs.has(s));

        if (!warned && import.meta.env.DEV) {
          warned = true;
          if (missingInWoo.length) {
            console.warn(
              "[woo] Editorial categories not found in WooCommerce:",
              missingInWoo,
            );
          }
          if (extraInWoo.length) {
            console.info(
              "[woo] WooCommerce categories without editorial entry:",
              extraInWoo,
            );
          }
        }

        setState({ loading: false, error: null, bySlug, missingInWoo, extraInWoo });
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Failed to load categories";
        setState({ ...EMPTY, loading: false, error: message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

/**
 * Returns the editorial CATALOG filtered to only nodes whose slugs exist in
 * Woo. While Woo is loading or unreachable, returns the full editorial tree
 * (graceful fallback so the storefront keeps working).
 */
export function useHydratedCatalog(): {
  catalog: Category[];
  loading: boolean;
  error: string | null;
} {
  const { bySlug, loading, error } = useWooCategories();

  const catalog = useMemo(() => {
    if (loading || error || bySlug.size === 0) return CATALOG;
    return filterTree(CATALOG, bySlug);
  }, [bySlug, loading, error]);

  return { catalog, loading, error };
}

function filterTree(
  nodes: Category[],
  bySlug: Map<string, WooCategory>,
): Category[] {
  const out: Category[] = [];
  for (const node of nodes) {
    if (!bySlug.has(node.slug.toLowerCase())) continue;
    const children = node.children ? filterTree(node.children, bySlug) : undefined;
    out.push({ ...node, children });
  }
  return out;
}