/**
 * LocalStorage-backed recently viewed product slugs (cap 12, FIFO).
 * Used by the PDP rail and the empty-filter state on category pages.
 */
const KEY = "pp.recentlyViewed.v1";
const MAX = 12;

export const recordRecentlyViewed = (slug: string) => {
  if (typeof window === "undefined" || !slug) return;
  try {
    const prev = loadRecentlyViewed().filter((s) => s !== slug);
    const next = [slug, ...prev].slice(0, MAX);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("pp:recentlyViewed"));
  } catch { /* ignore */ }
};

export const loadRecentlyViewed = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((s) => typeof s === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
};

export const clearRecentlyViewed = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("pp:recentlyViewed"));
};
