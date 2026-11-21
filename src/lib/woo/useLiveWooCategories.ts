import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { decodeEntities } from "./decodeEntities";

export type LiveWooCategory = {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  menu_order: number;
  product_count: number;
  descendant_product_count: number;
  /** Kept for backwards compatibility. Woo is the sole source of truth,
   * so every category with products is treated as visible. */
  visible_on_frontend?: boolean;
  visible_in_main_nav?: boolean;
  visible_in_mega_menu?: boolean;
  force_visible?: boolean;
  force_hidden?: boolean;
};

export type LiveWooNode = LiveWooCategory & { children: LiveWooNode[] };

type State = {
  loading: boolean;
  error: string | null;
  /** Top-level categories (parent_id is null) with their nested children. */
  tree: LiveWooNode[];
  /** Flat lookup by slug (lowercase). */
  bySlug: Map<string, LiveWooNode>;
};

const EMPTY: State = {
  loading: true,
  error: null,
  tree: [],
  bySlug: new Map(),
};

type Loaded = { tree: LiveWooNode[]; bySlug: Map<string, LiveWooNode> };

// One shared request per page load: the header nav, mega-menu and category
// grids all use this hook, and each used to fire its own identical query.
let shared: Promise<Loaded> | null = null;

async function fetchCategories(): Promise<Loaded> {
  const catRes = await supabase
    .from("woo_categories")
    .select("id, name, slug, parent_id, menu_order, product_count, descendant_product_count")
    .order("menu_order", { ascending: true })
    .order("name", { ascending: true });
  if (catRes.error) throw catRes.error;

  const rows = ((catRes.data ?? []) as LiveWooCategory[]).map((r) => ({
    ...r,
    visible_on_frontend: true,
    visible_in_main_nav: true,
    visible_in_mega_menu: true,
    force_visible: false,
    force_hidden: false,
  }));
  const byId = new Map<number, LiveWooNode>();
  const bySlug = new Map<string, LiveWooNode>();
  for (const r of rows) {
    const node: LiveWooNode = { ...r, name: decodeEntities(r.name), children: [] };
    byId.set(r.id, node);
    bySlug.set(r.slug.toLowerCase(), node);
  }
  const tree: LiveWooNode[] = [];
  for (const node of byId.values()) {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id)!.children.push(node);
    } else {
      tree.push(node);
    }
  }
  return { tree, bySlug };
}

function loadShared(): Promise<Loaded> {
  if (!shared) {
    shared = fetchCategories().catch((err) => {
      shared = null; // let the next mount retry after a failure
      throw err;
    });
  }
  return shared;
}

if (typeof window !== "undefined") {
  // Store updates bump this event; drop the shared copy so the next read is fresh.
  window.addEventListener("storefront:invalidate", () => {
    shared = null;
  });
}

/**
 * Reads the storefront taxonomy live from `public.woo_categories`.
 * When the table is empty (e.g. before WooCommerce is connected), `tree` is [].
 * The UI should render an empty/placeholder state in that case.
 */
export function useLiveWooCategories(): State {
  const [state, setState] = useState<State>(EMPTY);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const onInv = () => setTick((t) => t + 1);
    window.addEventListener("storefront:invalidate", onInv);
    return () => window.removeEventListener("storefront:invalidate", onInv);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadShared().then(
      ({ tree, bySlug }) => {
        if (!cancelled) setState({ loading: false, error: null, tree, bySlug });
      },
      (err) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Failed to load categories";
        setState({ ...EMPTY, loading: false, error: message });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return state;
}
