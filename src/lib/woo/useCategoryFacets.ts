import { useEffect, useState } from "react";

export type FacetValue = { value: string; count: number };
export type FacetConfig = {
  facet_key: string;
  facet_label: string;
  display: "chips" | "swatches" | "checkboxes" | "range" | "toggle" | string;
  position: number;
  options: Record<string, unknown>;
  values: FacetValue[];
  range: { min: number; max: number } | null;
};

type State = {
  facets: FacetConfig[];
  loading: boolean;
  error: string | null;
};

const cache = new Map<string, FacetConfig[]>();

export function useCategoryFacets(opts: {
  category?: string;
  editorial?: string;
  includeChildren?: boolean;
  /** Active facet selection — used by the server to recompute counts. */
  selected?: Record<string, string[]>;
  onSale?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  /** Count only items ready to buy right now. */
  inStockOnly?: boolean;
  /** Ask for the synthetic "Department" group (used on the search page). */
  withDepartment?: boolean;
}): State {
  const {
    category, editorial, includeChildren, selected, onSale, minPrice, maxPrice, search,
    inStockOnly, withDepartment,
  } = opts;
  const selectedKey = JSON.stringify(
    Object.entries(selected ?? {})
      .filter(([, v]) => v && v.length)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [k, [...v].sort()]),
  );
  const key = [
    editorial ?? "",
    category ?? "",
    includeChildren ? "ic" : "",
    selectedKey,
    onSale ? "s" : "",
    minPrice ?? "",
    maxPrice ?? "",
    search ?? "",
    inStockOnly ? "stk" : "",
    withDepartment ? "dept" : "",
  ].join("|");
  const [state, setState] = useState<State>(() => ({
    facets: cache.get(key) ?? [],
    loading: !cache.has(key),
    error: null,
  }));

  useEffect(() => {
    if (cache.has(key)) {
      setState({ facets: cache.get(key)!, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    (async () => {
      try {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (editorial) params.set("editorial", editorial);
        if (includeChildren) params.set("include_children", "1");
        for (const [k, vals] of Object.entries(selected ?? {})) {
          if (vals && vals.length) params.set(`f_${k}`, vals.join(","));
        }
        if (onSale) params.set("sale", "1");
        if (minPrice != null) params.set("min", String(minPrice));
        if (maxPrice != null) params.set("max", String(maxPrice));
        if (search) params.set("q", search);
        if (inStockOnly) params.set("stock", "1");
        if (withDepartment) params.set("with_department", "1");
        const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/category-facets`;
        const res = await fetch(`${base}?${params.toString()}`, {
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        const facets: FacetConfig[] = Array.isArray(data?.facets) ? data.facets : [];
        cache.set(key, facets);
        setState({ facets, loading: false, error: null });
      } catch (err) {
        if (cancelled) return;
        setState({
          facets: [],
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load filters",
        });
      }
    })();
    return () => { cancelled = true; };
  }, [key, category, editorial, includeChildren]);

  return state;
}