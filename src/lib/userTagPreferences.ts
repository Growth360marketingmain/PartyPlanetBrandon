/**
 * Lightweight client-side preference store.
 *
 * Tracks how often the user picks each filter tag (gender / size / season)
 * across category pages. Stored in localStorage so it persists across
 * sessions without any backend.
 *
 * Used by the mega menu to surface a "Recommended for you" strip.
 *
 * Privacy note: tag counts only — no PII, no product IDs, no behavior beyond
 * filter choices. Easy to clear via clearTagPreferences().
 */
export type TagGroup = "gender" | "size" | "season";

export type TagPreferences = {
  gender: Record<string, number>;
  size: Record<string, number>;
  season: Record<string, number>;
  /** ms epoch of last update — used to expire stale prefs. */
  updatedAt: number;
};

const STORAGE_KEY = "pp.tagPrefs.v1";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 60; // 60 days

const empty = (): TagPreferences => ({
  gender: {},
  size: {},
  season: {},
  updatedAt: Date.now(),
});

export const loadTagPreferences = (): TagPreferences => {
  if (typeof window === "undefined") return empty();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<TagPreferences>;
    // Age out fully if too old.
    if (parsed.updatedAt && Date.now() - parsed.updatedAt > MAX_AGE_MS) {
      return empty();
    }
    return {
      gender: parsed.gender ?? {},
      size: parsed.size ?? {},
      season: parsed.season ?? {},
      updatedAt: parsed.updatedAt ?? Date.now(),
    };
  } catch {
    return empty();
  }
};

const save = (prefs: TagPreferences) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    // Notify same-tab listeners (storage event only fires cross-tab).
    window.dispatchEvent(new Event("pp:tagPrefs"));
  } catch {
    /* localStorage may be disabled — fail silently */
  }
};

/** Increment a tag's score. Call when the user toggles a filter ON. */
export const recordTagSelection = (group: TagGroup, value: string) => {
  const prefs = loadTagPreferences();
  prefs[group][value] = (prefs[group][value] ?? 0) + 1;
  prefs.updatedAt = Date.now();
  save(prefs);
};

export const clearTagPreferences = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("pp:tagPrefs"));
};

/** Top-N values per group, ranked by score, ignoring zeros. */
export const getTopTags = (
  prefs: TagPreferences,
  group: TagGroup,
  limit = 3,
): string[] => {
  return Object.entries(prefs[group])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k]) => k);
};

/** True if the user has any recorded preferences at all. */
export const hasAnyPreferences = (prefs: TagPreferences): boolean =>
  Object.keys(prefs.gender).length +
    Object.keys(prefs.size).length +
    Object.keys(prefs.season).length >
  0;
