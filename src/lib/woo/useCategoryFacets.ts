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
}): State {
  const { category, editorial, includeChildren } = opts;
  const key = `${editorial ?? ""}|${category ?? ""}|${includeChildren ? "ic" : ""}`;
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