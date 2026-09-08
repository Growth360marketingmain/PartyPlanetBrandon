import { useCallback, useEffect, useState } from "react";

/**
 * Browser-local "saved items" and "recently viewed" memory.
 *
 * Deliberately storage-only (no account required): a shopper can heart a
 * product or come back tomorrow and pick up where they left off without
 * signing in. Cross-tab and cross-component updates are broadcast through a
 * tiny subscriber set plus the native `storage` event.
 */

export type ProductSnapshot = {
  slug: string;
  name: string;
  image: string;
  /** Effective (sale) price at the time it was saved. */
  price: number;
  compareAtPrice?: number | null;
  savedAt: number;
};

const FAVORITES_KEY = "pp_favorites_v1";
const RECENT_KEY = "pp_recently_viewed_v1";
const MAX_RECENT = 12;
const MAX_FAVORITES = 100;

type Listener = () => void;
const listeners: Record<string, Set<Listener>> = {
  [FAVORITES_KEY]: new Set(),
  [RECENT_KEY]: new Set(),
};

const read = (key: string): ProductSnapshot[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ProductSnapshot =>
        !!item && typeof item.slug === "string" && typeof item.name === "string",
    );
  } catch {
    return [];
  }
};

const write = (key: string, items: ProductSnapshot[]) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    /* quota or private mode — saved items are a nicety, never a blocker */
  }
  listeners[key]?.forEach((fn) => fn());
};

const subscribe = (key: string, fn: Listener) => {
  listeners[key]?.add(fn);
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners[key]?.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
};

function useStoredList(key: string) {
  const [items, setItems] = useState<ProductSnapshot[]>(() => read(key));
  useEffect(() => {
    const sync = () => setItems(read(key));
    sync();
    return subscribe(key, sync);
  }, [key]);
  return items;
}

/* ------------------------------- favorites ------------------------------ */

export const useFavorites = () => {
  const items = useStoredList(FAVORITES_KEY);

  const remove = useCallback((slug: string) => {
    write(
      FAVORITES_KEY,
      read(FAVORITES_KEY).filter((item) => item.slug !== slug),
    );
  }, []);

  const clear = useCallback(() => write(FAVORITES_KEY, []), []);

  return { items, remove, clear };
};

/** Heart state + toggle for a single product. */
export const useFavorite = (snapshot: Omit<ProductSnapshot, "savedAt"> | null) => {
  const slug = snapshot?.slug ?? "";
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const sync = () => setIsFavorite(read(FAVORITES_KEY).some((item) => item.slug === slug));
    sync();
    return subscribe(FAVORITES_KEY, sync);
  }, [slug]);

  const toggle = useCallback(() => {
    if (!snapshot?.slug) return false;
    const current = read(FAVORITES_KEY);
    const exists = current.some((item) => item.slug === snapshot.slug);
    const next = exists
      ? current.filter((item) => item.slug !== snapshot.slug)
      : [{ ...snapshot, savedAt: Date.now() }, ...current].slice(0, MAX_FAVORITES);
    write(FAVORITES_KEY, next);
    return !exists;
  }, [snapshot]);

  return { isFavorite, toggle };
};

/* ---------------------------- recently viewed --------------------------- */

export const useRecentlyViewed = (excludeSlug?: string) => {
  const items = useStoredList(RECENT_KEY);
  return excludeSlug ? items.filter((item) => item.slug !== excludeSlug) : items;
};

export const recordProductView = (snapshot: Omit<ProductSnapshot, "savedAt">) => {
  if (!snapshot?.slug) return;
  const current = read(RECENT_KEY).filter((item) => item.slug !== snapshot.slug);
  write(RECENT_KEY, [{ ...snapshot, savedAt: Date.now() }, ...current].slice(0, MAX_RECENT));
};
