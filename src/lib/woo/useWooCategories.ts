import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CATALOG, flattenCategories, type Category } from "@/config/catalog";
import { useLiveWooCategories, type LiveWooNode } from "./useLiveWooCategories";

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
  // Live Woo taxonomy is the source of truth. Static CATALOG only supplies
  // editorial metadata (emoji / hint / mode / featured flag) by slug overlay.
  // While Woo is still loading or unreachable, fall back to CATALOG so the
  // storefront keeps rendering.
  const { tree, loading, error } = useLiveWooCategories();
  const catalog = useMemo<Category[]>(() => {
    if (!tree.length) return CATALOG;
    return convertLiveTree(tree);
  }, [tree]);
  return { catalog, loading, error };
}

// --- Live → editorial conversion ---------------------------------------------

/** Top-level Woo slugs that should appear as hero tiles on the Shop page. */
const FEATURED_TOP_SLUGS = new Set<string>([
  "balloons",
  "birthdays",
  "costumes",
  "seasonal",
  "party-supplies",
  "themes-occasions",
  "graduation",
  "shop-by-color",
]);

/** Top-level Woo slugs that belong on the "Occasion" sidebar tab. */
const OCCASION_TOP_SLUGS = new Set<string>([
  "birthdays",
  "graduation",
  "seasonal",
  "themes-occasions",
  "weddings",
  "anniversary",
  "baby-shower",
  "bridal-shower",
]);

/** Top-level / internal Woo slugs we never want to surface anywhere. */
const HIDDEN_TOP_SLUGS = new Set<string>([
  "uncategorized",
  "latex-balloons-builder",
  "balloon-numbers-toppers",
  "balloon-letters-toppers",
  "balloon-shapes-bouquet",
  "balloon-weights-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
]);

const slugMetaMap = (() => {
  const m = new Map<string, Partial<Category>>();
  for (const { node } of flattenCategories(CATALOG)) {
    m.set(node.slug.toLowerCase(), {
      emoji: node.emoji,
      hint: node.hint,
      mode: node.mode,
      featured: node.featured,
      pinned: node.pinned,
      hideInMenu: node.hideInMenu,
    });
  }
  return m;
})();

function convertLiveNode(node: LiveWooNode, depth: number): Category {
  const meta = slugMetaMap.get(node.slug.toLowerCase()) ?? {};
  const kids = node.children
    .filter((c) => !HIDDEN_TOP_SLUGS.has(c.slug))
    .filter((c) => isNodeVisible(c))
    .map((c) => convertLiveNode(c, depth + 1));
  const out: Category = {
    slug: node.slug,
    name: node.name,
    emoji: meta.emoji,
    hint: meta.hint,
    pinned: meta.pinned,
    hideInMenu: meta.hideInMenu,
    children: kids.length ? kids : undefined,
  };
  if (depth === 0) {
    out.mode = meta.mode ?? (OCCASION_TOP_SLUGS.has(node.slug) ? "occasion" : "type");
    out.featured = meta.featured ?? FEATURED_TOP_SLUGS.has(node.slug);
  }
  return out;
}

function convertLiveTree(tree: LiveWooNode[]): Category[] {
  return tree
    .filter((n) => !HIDDEN_TOP_SLUGS.has(n.slug))
    .filter((n) => isNodeVisible(n))
    .map((n) => convertLiveNode(n, 0));
}

/**
 * A node is shown if force_visible OR (not force_hidden AND
 * (its own coverage says visible OR any descendant is visible)).
 * Defaults to true when no coverage row is present (graceful fallback).
 */
function isNodeVisible(node: LiveWooNode): boolean {
  if (node.force_hidden) return false;
  if (node.force_visible) return true;
  if (node.visible_on_frontend !== false) return true;
  return node.children.some((c) => isNodeVisible(c));
}

/** Walk a slug path against a live-aware catalog and return the matched chain. */
export function findChainIn(catalog: Category[], parts: string[]): Category[] {
  const chain: Category[] = [];
  let pool: Category[] | undefined = catalog;
  for (const part of parts) {
    const match = pool?.find((c) => c.slug === part);
    if (!match) return chain;
    chain.push(match);
    pool = match.children;
  }
  return chain;
}

/**
 * DFS a live catalog for the FIRST node whose slug matches `leafSlug`, and
 * return the full chain (root → ... → matched node). Used to canonicalize
 * legacy short URLs like `/shop/bouquets` → `/shop/balloons/bouquets`.
 */
export function findChainToSlug(
  catalog: Category[],
  leafSlug: string,
): Category[] {
  const walk = (nodes: Category[], trail: Category[]): Category[] | null => {
    for (const n of nodes) {
      const next = [...trail, n];
      if (n.slug === leafSlug) return next;
      if (n.children?.length) {
        const hit = walk(n.children, next);
        if (hit) return hit;
      }
    }
    return null;
  };
  return walk(catalog, []) ?? [];
}

/** Flatten a catalog into `{ chain, node }` rows (live or static). */
export function flattenIn(catalog: Category[]): Array<{ chain: string[]; node: Category }> {
  return flattenCategories(catalog);
}

/** Top-levels filtered by sidebar mode against a live-aware catalog. */
export function topsByModeIn(
  catalog: Category[],
  mode: "type" | "occasion",
): Category[] {
  return catalog.filter((c) => c.mode === mode);
}