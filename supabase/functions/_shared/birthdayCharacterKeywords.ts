// Maps Woo birthday subcategory slugs -> name keywords that should auto-route
// a product into that subcategory. Matching is case-insensitive, whole-word.
//
// Add aliases here whenever a product name uses a different spelling than
// the subcategory slug. Keep entries narrow to avoid false positives.

import EDITORIAL from "./editorialCategories.json" with { type: "json" };

const ALIASES: Record<string, string[]> = {
  "sonic": ["sonic"],
  "avengers": ["avengers"],
  "baby-shark": ["baby shark"],
  "barbie": ["barbie"],
  "batman": ["batman"],
  "bluey": ["bluey"],
  "building-blocks": ["building blocks", "lego"],
  "cars": ["cars"],
  "coco-melon": ["cocomelon", "coco melon", "coco-melon"],
  "construction": ["construction"],
  "disney-princess": ["disney princess"],
  "encanto": ["encanto"],
  "dr-seuss": ["dr seuss", "dr. seuss", "seuss"],
  "cartoon-characters": [],
  "dc": ["dc comics"],
  "babies": [],
  "boys": [],
};

// Words that are too generic / risky to auto-match on their own.
const DENY = new Set(["dc", "babies", "boys", "girls", "cars"]);

// Pull birthday subcategory slugs from the shared editorial config so this
// file stays in sync as new subcats are added.
const BIRTHDAY_SLUGS: string[] = (
  (EDITORIAL as Record<string, string[]>)["birthday"] ??
  (EDITORIAL as Record<string, string[]>)["birthday-balloons"] ??
  (EDITORIAL as Record<string, string[]>)["birthdays"] ??
  []
).filter((s) => !!s);

function buildKeywordMap(): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const slug of BIRTHDAY_SLUGS) {
    const explicit = ALIASES[slug];
    if (explicit && explicit.length > 0) {
      m.set(slug, explicit);
      continue;
    }
    if (DENY.has(slug)) continue;
    // Default: derive a single keyword from the slug (replace dashes w/ space).
    const kw = slug.replace(/-/g, " ").trim();
    // Skip very short tokens to avoid noise.
    if (kw.length < 4) continue;
    m.set(slug, [kw]);
  }
  return m;
}

const KEYWORD_MAP = buildKeywordMap();

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Return birthday subcategory slugs whose keyword appears as a whole-word
 * match in the given product name.
 */
export function deriveBirthdayCategories(name: string | null | undefined): string[] {
  if (!name) return [];
  const t = ` ${String(name).toLowerCase()} `;
  const out: string[] = [];
  for (const [slug, keywords] of KEYWORD_MAP) {
    for (const kw of keywords) {
      const re = new RegExp(`(?<![a-z0-9])${escapeRe(kw.toLowerCase())}(?![a-z0-9])`);
      if (re.test(t)) {
        out.push(slug);
        break;
      }
    }
  }
  return out;
}

/** Merge derived birthday slugs into an existing derived_category_slugs array. */
export function withBirthdayDerivations(
  name: string | null | undefined,
  existing: string[] | null | undefined,
): string[] {
  const derived = deriveBirthdayCategories(name);
  const set = new Set<string>([...(existing ?? []), ...derived]);
  return Array.from(set);
}