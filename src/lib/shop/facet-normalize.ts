/**
 * Facet value normalization.
 *
 * The catalog carries the same idea under several spellings: "Costume" and
 * "Costumes", "Napkin" and "Napkins", "Prop" and "Weapon". Showing all of them
 * makes the filter panel look broken and splits the counts.
 *
 * This module merges those raw values into one shopper-facing option, keeps a
 * map back to every raw value it covers, and expands a shopper's selection
 * again before we query the backend (which still filters on raw values).
 */

import type { FacetConfig, FacetValue } from "@/lib/woo/useCategoryFacets";

/** Key on `FacetConfig.options` holding canonical -> raw values. */
export const RAW_MAP_KEY = "__rawMap";

const titleCase = (s: string) =>
  s.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

/** Words ending in "s" that are already singular. */
const KEEP_S = new Set([
  "glass", "glasses", "dress", "class", "cross", "gas", "plus", "bass",
  "tights", "shorts", "pants", "scissors", "sunglasses", "fangs",
]);

const singularize = (s: string) => {
  const low = s.toLowerCase();
  if (KEEP_S.has(low)) return low;
  if (/ies$/.test(low)) return low.replace(/ies$/, "y");
  if (/ses$/.test(low)) return low.replace(/es$/, "");
  if (/[^s]s$/.test(low)) return low.replace(/s$/, "");
  return low;
};

/**
 * Only singularize the last word of a multi-word value ("star wars" would
 * otherwise be treated as one token), and never invent a spelling: unless the
 * singular form is actually present in the same facet's value list, keep the
 * value exactly as the catalog spells it. That's what stops real values like
 * "Christmas", "Star Wars" and "Jumbo Plus" from being shown as "Christma",
 * "Star War" and "Jumbo Plu".
 */
const singularizePhrase = (s: string, present?: Set<string>) => {
  const low = s.toLowerCase().trim();
  const parts = low.split(" ");
  const last = parts[parts.length - 1];
  const sing = singularize(last);
  if (sing === last) return low;
  const candidate = [...parts.slice(0, -1), sing].join(" ");
  return present?.has(candidate) ? candidate : low;
};

/**
 * Product-type buckets. Keys are singularized lowercase raw values; values are
 * the shopper-facing bucket label.
 */
const TYPE_BUCKETS: Record<string, string> = {};
const bucket = (label: string, raws: string[]) => {
  for (const r of raws) TYPE_BUCKETS[singularize(r)] = label;
};

bucket("Costumes", ["costume", "costumes", "child costume", "adult costume", "pet costume", "cosplay"]);
bucket("Masks", ["mask", "masks", "half mask", "full mask"]);
bucket("Wigs", ["wig", "wigs", "hairpiece", "beard", "facial hair"]);
bucket("Makeup & FX", ["makeup", "make up", "fx makeup", "face paint", "face painting", "fake blood", "blood", "special effects", "contact lenses", "teeth", "fangs"]);
bucket("Props & Weapons", ["prop", "props", "weapon", "weapons", "sword", "knife prop", "wand", "scythe", "pitchfork"]);
bucket("Decorations & Animatronics", [
  "animatronic", "animatronics", "decoration", "decorations", "decor",
  "banner", "banners", "garland", "garlands", "centerpiece", "centerpieces",
  "hanging decoration", "yard decor", "yard sign", "lantern", "lanterns",
  "light", "lights", "fog machine", "fog juice", "cobweb", "webbing", "scene setter", "backdrop",
]);
bucket("Balloons", [
  "balloon", "balloons", "foil balloon", "foil balloons", "latex balloon", "latex balloons",
  "mylar balloon", "mylar balloons", "balloon bouquet", "balloon bouquets", "bouquet",
  "balloon weight", "balloon weights", "balloon accessory", "balloon accessories",
]);
bucket("Tableware", [
  "plate", "plates", "cup", "cups", "napkin", "napkins", "cutlery", "fork", "forks",
  "spoon", "spoons", "knife", "knives", "table cover", "tablecover", "table covers",
  "tablecloth", "straw", "straws", "serveware", "platter", "bowl", "bowls",
]);
bucket("Party Favors", ["favor", "favors", "party favor", "party favors", "goody bag", "treat bag", "loot bag", "sticker", "stickers", "tattoo", "tattoos"]);
bucket("Candy & Treats", ["candy", "candies", "chocolate", "snack", "snacks", "treat", "treats"]);
bucket("Accessories", [
  "accessory", "accessories", "costume accessory", "costume accessories",
  "hat", "hats", "tiara", "crown", "headband", "glove", "gloves", "cape",
  "glasses", "sunglasses", "jewelry", "necklace", "earrings", "boa", "sash",
  "apron", "belt", "bag", "purse", "shoe", "shoes", "socks", "tights", "wings", "tail", "ears",
]);
bucket("Invitations & Cards", ["invitation", "invitations", "card", "cards", "thank you note"]);
bucket("Piñatas & Games", ["pinata", "pinatas", "piñata", "game", "games", "activity", "activities"]);
bucket("Gift Wrap & Bags", ["gift bag", "gift bags", "gift wrap", "wrapping paper", "tissue paper", "bow", "bows", "ribbon"]);

/** Value meaning "hide this option" (it's already offered by another group). */
export const DROP_VALUE = "";

/** Balloon size tiers, matched against cleaned lowercase values. */
const BALLOON_TIERS: Array<[RegExp, string]> = [
  [/^jumbo\s*plus\b/, "Jumbo Plus (44\"+)"],
  [/^jumbo\b/, "Jumbo (35–43\")"],
  [/^super\s*-?\s*shapes?\b/, "Super Shape (19–34\")"],
  [/^standard\b/, "Standard (15–18\")"],
  [/^(airwalkers?|airloonz)\b/, "AirWalker"],
  [/^twisting\b/, "Twisting"],
];
/** Smallest to largest, the order shoppers compare tiers in. */
export const BALLOON_TIER_ORDER = [
  "Standard (15–18\")", "Super Shape (19–34\")", "Jumbo (35–43\")", "Jumbo Plus (44\"+)", "AirWalker", "Twisting",
];
const balloonTier = (low: string) => BALLOON_TIERS.find(([re]) => re.test(low))?.[1];

/** Same idea, different spelling, inside the Theme/Occasion groups. */
const THEME_SYNONYMS: Record<string, string> = {
  "hawaiian / luau": "Luau",
  "hawaiian": "Luau",
  "luau": "Luau",
  "baby shower": "Baby Shower",
  "babyshower": "Baby Shower",
  "valentines day": "Valentine's Day",
  "valentine's day": "Valentine's Day",
  "fathers day": "Father's Day",
  "mothers day": "Mother's Day",
  "superheroes": "Superhero",
};

/**
 * The canonical shopper-facing label for one raw facet value.
 * Returns DROP_VALUE when the option belongs in a different filter group.
 *
 * `present` is the set of every cleaned lowercase value the same facet offers;
 * a plural is only folded into its singular when that singular really exists.
 */
export function canonicalFacetValue(
  facetKey: string,
  raw: string,
  present?: Set<string>,
): string {
  const cleaned = raw.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return raw;
  const low = cleaned.toLowerCase();

  if (facetKey === "product_type_norm" || facetKey === "tags_norm") {
    const b = TYPE_BUCKETS[low] ?? TYPE_BUCKETS[singularize(low)];
    if (b) return b;
  }

  // "Balloon size" offers tiers only; exact inches live under "Size".
  if (facetKey === "size_group") {
    const tier = balloonTier(low);
    if (tier) return tier;
    if (/^\d+(\.\d+)?\s*("|”|in|inch|inches)?$/.test(low)) return DROP_VALUE;
  }

  // "Size" offers exact measurements; tier words live under "Balloon size".
  if (facetKey === "size_norm") {
    if (balloonTier(low)) return DROP_VALUE;
    const inch = low.match(/^(\d+(?:\.\d+)?)\s*(?:"|”|in|inch|inches)$/);
    if (inch) return `${inch[1]}"`;
  }

  if (facetKey === "theme" || facetKey === "occasion" || facetKey === "holiday") {
    const syn = THEME_SYNONYMS[low] ?? THEME_SYNONYMS[low.replace(/'/g, "")];
    if (syn) return syn;
  }

  // Merge singular/plural spellings only when both really appear.
  return titleCase(singularizePhrase(low, present));
}

/** Values we never want to show for a facet, regardless of category. */
const GLOBAL_VALUE_DENY = new Set(["unknown", "n a", "na", "other", "misc", "none", "default", "uncategorized"]);

export type MergedFacet = FacetConfig & {
  options: Record<string, unknown>;
};

/**
 * Merge a facet's raw values into canonical options, summing counts and
 * recording which raw values each option covers.
 */
export function mergeFacet(
  facet: FacetConfig,
  opts: { deny?: Set<string> | null; priority?: string[] | null } = {},
): MergedFacet {
  if (!Array.isArray(facet.values) || facet.values.length === 0) {
    return facet as MergedFacet;
  }
  const deny = opts.deny ?? null;
  const byCanonical = new Map<string, { value: string; count: number; raw: string[] }>();
  // Every spelling this facet actually offers, so plural folding can only pick
  // a form that exists in the catalog.
  const present = new Set(
    facet.values.map((v) =>
      v.value.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase(),
    ),
  );

  for (const v of facet.values) {
    const low = v.value.toLowerCase().trim();
    if (GLOBAL_VALUE_DENY.has(low.replace(/[/_-]+/g, " "))) continue;
    const canonical = canonicalFacetValue(facet.facet_key, v.value, present);
    if (canonical === DROP_VALUE) continue;
    if (deny && (deny.has(canonical.toLowerCase()) || deny.has(low))) continue;
    const hit = byCanonical.get(canonical);
    if (hit) {
      hit.count += v.count;
      if (!hit.raw.includes(v.value)) hit.raw.push(v.value);
    } else {
      byCanonical.set(canonical, { value: canonical, count: v.count, raw: [v.value] });
    }
  }

  const priority = (opts.priority ?? []).map((p) => p.toLowerCase());
  const rank = (label: string) => {
    const i = priority.indexOf(label.toLowerCase());
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };

  const entries = Array.from(byCanonical.values()).sort((a, b) => {
    const ra = rank(a.value), rb = rank(b.value);
    if (ra !== rb) return ra - rb;
    if (b.count !== a.count) return b.count - a.count;
    return a.value.localeCompare(b.value);
  });

  const rawMap: Record<string, string[]> = {};
  const values: FacetValue[] = entries.map((e) => {
    rawMap[e.value] = e.raw;
    return { value: e.value, count: e.count };
  });

  return {
    ...facet,
    values,
    options: { ...(facet.options ?? {}), [RAW_MAP_KEY]: rawMap },
  };
}

/**
 * Turn the shopper's canonical selections back into every raw value the
 * backend needs to match. Unknown values pass through untouched.
 */
export function expandFacetSelection(
  facets: FacetConfig[],
  selected: Record<string, string[]> | undefined,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!selected) return out;
  const mapByKey = new Map<string, Record<string, string[]>>();
  for (const f of facets) {
    const m = (f.options as Record<string, unknown> | undefined)?.[RAW_MAP_KEY];
    if (m && typeof m === "object") mapByKey.set(f.facet_key, m as Record<string, string[]>);
  }
  for (const [key, vals] of Object.entries(selected)) {
    if (!vals?.length) continue;
    const map = mapByKey.get(key);
    const expanded = new Set<string>();
    for (const v of vals) {
      const raws = map?.[v];
      if (raws?.length) raws.forEach((r) => expanded.add(r));
      else expanded.add(v);
    }
    out[key] = Array.from(expanded);
  }
  return out;
}

/** Shopper-friendly group labels, overriding whatever the backend sends. */
export const FACET_LABEL_OVERRIDES: Record<string, string> = {
  product_type_norm: "Shop by type",
  age_group: "Who it's for",
  audience_gender: "Style",
  size_norm: "Size",
  size_group: "Balloon size",
  color_family: "Color",
  character_name: "Character",
  tags_norm: "Features",
  theme: "Theme",
  balloon_type: "Balloon type",
  pack_count: "Pack size",
  material: "Material",
  availability: "Availability",
  price: "Price",
};

/** Halloween shoppers look for these colors first. */
export const HALLOWEEN_COLOR_PRIORITY = [
  "Black", "Orange", "Purple", "Green", "Red", "White", "Silver", "Gold",
];

/** Halloween "Shop by type" ordering — the buckets people browse most. */
export const HALLOWEEN_TYPE_PRIORITY = [
  "Costumes",
  "Masks",
  "Wigs",
  "Makeup & FX",
  "Props & Weapons",
  "Decorations & Animatronics",
  "Accessories",
  "Balloons",
  "Tableware",
  "Party Favors",
];

/** facet_key -> (canonical -> raw values) for a prepared facet list. */
export function collectRawMaps(
  facets: FacetConfig[],
): Record<string, Record<string, string[]>> {
  const out: Record<string, Record<string, string[]>> = {};
  for (const f of facets) {
    const m = (f.options as Record<string, unknown> | undefined)?.[RAW_MAP_KEY];
    if (m && typeof m === "object") out[f.facet_key] = m as Record<string, string[]>;
  }
  return out;
}

/**
 * Expand canonical selections using a previously collected raw map. Values with
 * no known mapping pass through, so filtering still works before the facet
 * payload has loaded.
 */
export function expandWithMaps(
  maps: Record<string, Record<string, string[]>>,
  selected: Record<string, string[]> | undefined,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!selected) return out;
  for (const [key, vals] of Object.entries(selected)) {
    if (!vals?.length) continue;
    const map = maps[key];
    const expanded = new Set<string>();
    for (const v of vals) {
      const raws = map?.[v];
      if (raws?.length) raws.forEach((r) => expanded.add(r));
      else expanded.add(v);
    }
    out[key] = Array.from(expanded);
  }
  return out;
}
