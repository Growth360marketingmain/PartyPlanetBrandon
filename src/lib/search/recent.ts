const KEY = "pp:recentSearches";
const MAX = 6;

export const getRecent = (): string[] => {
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

export const pushRecent = (q: string): string[] => {
  const trimmed = q.trim();
  if (!trimmed) return getRecent();
  const next = [trimmed, ...getRecent().filter((s) => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, MAX);
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
};

export const removeRecent = (q: string): string[] => {
  const next = getRecent().filter((s) => s.toLowerCase() !== q.toLowerCase());
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
};

export const clearRecent = (): void => {
  try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
};

export const TRENDING_SEARCHES = [
  "balloon bouquet",
  "bluey",
  "halloween costumes",
  "graduation",
  "baby shower",
  "piñata",
  "mickey mouse",
  "birthday banner",
];
