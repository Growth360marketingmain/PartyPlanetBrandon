// Dictionary-driven product normalizer.
//
// Strict matching against the normalization_dictionary table. Color and size
// have a token-extraction fallback (e.g. "Lemon Yellow" -> Yellow) since those
// are safe; everything else is dictionary-only.
//
// Unmapped raw values are logged via the log_unmapped() RPC for admin review.

import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";
import {
  deriveMylarTierSlug,
  parseInchesFromName,
  tierSlugForInches,
  isAirwalkerName,
  TIER_SIZE_GROUP_LABEL,
} from "./mylarTierRules.ts";

export type DictRow = {
  kind: string;
  raw_value: string;
  normalized_value: string;
  normalized_group: string | null;
};

export interface Dictionaries {
  // kind -> lowercased raw_value -> entry
  byKind: Map<string, Map<string, DictRow>>;
  // kind -> sorted (longest-first) lowercase keys for keyword scanning
  keysByKind: Map<string, string[]>;
}

const ESCAPE_RE = /[.*+?^${}()|[\]\\]/g;
const escape = (s: string) => s.replace(ESCAPE_RE, "\\$&");

const lower = (s: string) => s.toLowerCase();
const dedupe = <T>(arr: T[]) => Array.from(new Set(arr.filter((v) => v != null && v !== "")));

function decodeEntities(s: string) {
  return (s ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&nbsp;/g, " ");
}

export async function loadDictionaries(supabase: SupabaseClient): Promise<Dictionaries> {
  const { data, error } = await supabase
    .from("normalization_dictionary")
    .select("kind,raw_value,normalized_value,normalized_group");
  if (error) throw new Error("loadDictionaries: " + error.message);

  const byKind = new Map<string, Map<string, DictRow>>();
  for (const row of (data ?? []) as DictRow[]) {
    let m = byKind.get(row.kind);
    if (!m) { m = new Map(); byKind.set(row.kind, m); }
    m.set(lower(row.raw_value), row);
  }
  const keysByKind = new Map<string, string[]>();
  for (const [kind, m] of byKind) {
    const keys = Array.from(m.keys()).sort((a, b) => b.length - a.length);
    keysByKind.set(kind, keys);
  }
  return { byKind, keysByKind };
}

function findInText(dict: Dictionaries, kind: string, text: string): DictRow[] {
  const keys = dict.keysByKind.get(kind);
  if (!keys) return [];
  const m = dict.byKind.get(kind)!;
  const t = ` ${lower(text)} `;
  const hits: DictRow[] = [];
  const consumed = new Set<string>();
  for (const key of keys) {
    if (consumed.has(key)) continue;
    // word-boundary-ish match: whitespace or punctuation around
    const re = new RegExp(`(?<![a-z0-9])${escape(key)}(?![a-z0-9])`, "g");
    if (re.test(t)) {
      consumed.add(key);
      hits.push(m.get(key)!);
    }
  }
  return hits;
}

function findFirst(dict: Dictionaries, kind: string, text: string): DictRow | null {
  const hits = findInText(dict, kind, text);
  return hits[0] ?? null;
}

// Sizes need pattern extraction because raw values are infinite (every inch combo)
function extractBalloonSizes(dict: Dictionaries, text: string): { values: string[]; groups: string[]; raws: string[] } {
  const t = decodeEntities(text);
  const out: string[] = [];
  const groups: string[] = [];
  const raws: string[] = [];

  // First try direct dictionary hits ("Jumbo", "260Q", "Super Shape")
  const hits = findInText(dict, "balloon_size", t);
  for (const h of hits) {
    out.push(h.normalized_value);
    if (h.normalized_group) groups.push(h.normalized_group);
  }

  const m = dict.byKind.get("balloon_size") ?? new Map<string, DictRow>();
  const lookup = (raw: string) => m.get(lower(raw)) ?? null;

  // Inch patterns: 11", 11 inch, 9-12"
  for (const x of t.matchAll(/(\d{1,3})(?:\s*-\s*(\d{1,3}))?\s*(?:"|''|in\b|inch(?:es)?\b)/gi)) {
    const a = x[1], b = x[2];
    const candidates = b ? [`${a}-${b} inch`, `${a}-${b}"`] : [`${a} inch`, `${a}"`];
    let matched = false;
    for (const c of candidates) {
      const hit = lookup(c);
      if (hit) { out.push(hit.normalized_value); if (hit.normalized_group) groups.push(hit.normalized_group); matched = true; break; }
    }
    if (!matched) raws.push(b ? `${a}-${b} inch` : `${a} inch`);
  }
  // Foot patterns: 2ft, 3 ft, 2'
  for (const x of t.matchAll(/(\d{1,3})\s*(?:'|ft\b|feet\b|foot\b)/gi)) {
    const c = `${x[1]} ft`;
    const hit = lookup(c) ?? lookup(`${x[1]}ft`);
    if (hit) { out.push(hit.normalized_value); if (hit.normalized_group) groups.push(hit.normalized_group); }
    else raws.push(c);
  }
  return { values: dedupe(out), groups: dedupe(groups), raws: dedupe(raws) };
}

function extractCostumeSizes(dict: Dictionaries, text: string): { values: string[]; groups: string[]; raws: string[] } {
  const t = decodeEntities(text);
  const m = dict.byKind.get("costume_size") ?? new Map<string, DictRow>();
  const out: string[] = [];
  const groups: string[] = [];
  const raws: string[] = [];
  const push = (raw: string) => {
    const hit = m.get(lower(raw));
    if (hit) { out.push(hit.normalized_value); if (hit.normalized_group) groups.push(hit.normalized_group); }
    else raws.push(raw);
  };

  // Letter sizes
  for (const x of t.matchAll(/\b(XS|S|M|L|XL|XXL|XXXL|2XL|3XL|small|medium|large|x-?large|xx-?large|extra small|extra large|one size)\b/gi)) {
    push(x[1]);
  }
  // Toddler T-sizes (3T, 4T, 3T-4T)
  for (const x of t.matchAll(/\b(\d{1,2}T)(?:\s*-\s*(\d{1,2}T))?\b/gi)) {
    push(x[2] ? `${x[1]}-${x[2]}` : x[1]);
  }
  // Numeric ranges 8-10, 14-16, "8 to 10"
  for (const x of t.matchAll(/\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\b/gi)) {
    const a = parseInt(x[1], 10), b = parseInt(x[2], 10);
    if (a > 0 && b > a && b <= 24) push(`${a}-${b}`);
  }
  return { values: dedupe(out), groups: dedupe(groups), raws: dedupe(raws) };
}

// Color fallback: scan single tokens against the color dictionary
function colorTokenFallback(dict: Dictionaries, text: string): { exact: string[]; family: string[] } {
  const m = dict.byKind.get("color") ?? new Map<string, DictRow>();
  const tokens = lower(text).split(/[^a-z]+/).filter((w) => w.length >= 3);
  const exact: string[] = [];
  const family: string[] = [];
  for (const tok of tokens) {
    const hit = m.get(tok);
    if (hit) {
      exact.push(hit.normalized_value);
      if (hit.normalized_group) family.push(hit.normalized_group);
    }
  }
  return { exact: dedupe(exact), family: dedupe(family) };
}

function extractPackCount(text: string): number | null {
  const t = decodeEntities(text);
  const patterns = [
    /(\d{1,4})\s*(?:ct|count|cnt)\b/i,
    /(\d{1,4})\s*(?:pk|pack|pieces?|pcs?)\b/i,
    /\bpack\s*of\s*(\d{1,4})\b/i,
    /\b(\d{1,4})\s*[-/]\s*pack\b/i,
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (Number.isFinite(n) && n > 0 && n < 10000) return n;
    }
  }
  return null;
}

function categoryFamily(slugs: string[]) {
  const s = slugs.map(lower);
  const has = (kw: string) => s.some((x) => x.includes(kw));
  return {
    isBalloon: has("balloon"),
    isCostume: has("costume"),
    isCandy: has("candy") || has("favor"),
  };
}

export interface Normalized {
  sku: string | null;
  brand: string | null;
  product_type_norm: string | null;
  color_family: string[];
  color_exact: string[];
  size_norm: string[];
  size_group: string | null;
  pack_count: number | null;
  material: string[];
  theme: string[];
  character_name: string[];
  license: string[];
  occasion: string[];
  holiday: string[];
  audience_gender: string | null;
  age_group: string | null;
  balloon_type: string | null;
  inflation_type: string | null;
  tags_norm: string[];
  // Diagnostics
  unmapped: Array<{ kind: string; raw: string }>;
  confidence: number;
}

export function normalizeProductWithDict(p: any, categorySlugs: string[], dict: Dictionaries): Normalized {
  const title = decodeEntities(String(p?.name ?? ""));
  const shortDesc = decodeEntities(String(p?.short_description ?? "").replace(/<[^>]+>/g, " "));
  const tags: string[] = Array.isArray(p?.tags) ? p.tags.map((t: any) => decodeEntities(String(t?.name ?? ""))).filter(Boolean) : [];
  const attrs: any[] = Array.isArray(p?.attributes) ? p.attributes : [];
  const sku = (p?.sku ?? "").toString().trim() || null;
  const corpus = [title, shortDesc, tags.join(" "), categorySlugs.join(" ")].join(" \n ");

  // Pull values from explicit Woo attributes for color/size/material
  const attrColors: string[] = [];
  const attrSizes: string[] = [];
  const attrMaterials: string[] = [];
  const attrAllOptions: string[] = [];
  for (const a of attrs) {
    const name = String(a?.name ?? "").toLowerCase();
    const opts: string[] = Array.isArray(a?.options) ? a.options.map((x: any) => decodeEntities(String(x))) : [];
    attrAllOptions.push(...opts);
    if (name.includes("color") || name.includes("colour")) attrColors.push(...opts);
    if (name.includes("size")) attrSizes.push(...opts);
    if (name.includes("material")) attrMaterials.push(...opts);
  }

  // Determine product family from category slugs OR title (catches "Uncategorized" cases)
  const titleLow = lower(title);
  const fam = {
    isBalloon: categoryFamily(categorySlugs).isBalloon || /balloon/.test(titleLow),
    isCostume: categoryFamily(categorySlugs).isCostume || /costume/.test(titleLow),
    isCandy:   categoryFamily(categorySlugs).isCandy   || /candy|favor/.test(titleLow),
  };
  const unmapped: Array<{ kind: string; raw: string }> = [];

  // ── Color: dictionary first, then token fallback ──
  const colorSrc = [title, ...attrColors].join(" ");
  const colorHits = findInText(dict, "color", colorSrc);
  let color_exact = colorHits.map((h) => h.normalized_value);
  let color_family = colorHits.map((h) => h.normalized_group ?? "").filter(Boolean);
  if (color_exact.length === 0) {
    const fallback = colorTokenFallback(dict, colorSrc);
    color_exact = fallback.exact;
    color_family = fallback.family;
  }
  // Log explicit Woo color attributes that didn't map
  for (const c of attrColors) {
    const m = dict.byKind.get("color")?.get(lower(c));
    if (!m && c.trim()) unmapped.push({ kind: "color", raw: c.trim() });
  }

  // ── Sizes (split by category context) ──
  let size_norm: string[] = [];
  let size_group: string | null = null;
  if (fam.isBalloon) {
    // Scan title AND any attribute options (Woo often uses "Variant" instead of "Size")
    const r = extractBalloonSizes(dict, [title, ...attrSizes, ...attrAllOptions].join(" "));
    size_norm = r.values;
    size_group = r.groups[0] ?? null;
    // Authoritative pa_balloon_size_group computation per the new spec:
    //   17"–19" → Standard, 20"–35" → Super Shape, 36"–42" → Jumbo,
    //   43"–68" → Jumbo Plus. AirWalker/AirLoonz override numeric buckets.
    // We override the dictionary-derived group whenever we can compute one
    // deterministically, so all existing + new products end up on the same
    // shopper-facing labels (Standard / Super Shape / Jumbo / Jumbo Plus /
    // AirWalker / AirLoonz) regardless of dictionary drift.
    {
      const sizeText = [title, ...attrSizes, ...attrAllOptions].join(" ");
      if (isAirwalkerName(sizeText) || categorySlugs.includes("airloonz-airwalker")) {
        size_group = TIER_SIZE_GROUP_LABEL["airloonz-airwalker"];
      } else {
        const inches = parseInchesFromName(sizeText);
        const tier = inches != null ? tierSlugForInches(inches) : null;
        if (tier) size_group = TIER_SIZE_GROUP_LABEL[tier];
      }
    }
    for (const raw of r.raws) unmapped.push({ kind: "balloon_size", raw });
  } else if (fam.isCostume) {
    const r = extractCostumeSizes(dict, [title, ...attrSizes, ...attrAllOptions].join(" "));
    size_norm = r.values;
    size_group = r.groups[0] ?? null;
    for (const raw of r.raws) unmapped.push({ kind: "costume_size", raw });
  } else {
    // Try costume_size dict (covers letter sizes generically)
    const r = extractCostumeSizes(dict, [title, ...attrSizes].join(" "));
    size_norm = r.values;
    size_group = r.groups[0] ?? null;
  }

  // ── Materials ──
  const materialSrc = [title, shortDesc, ...attrMaterials].join(" ");
  const matHits = findInText(dict, "material", materialSrc);
  const material = matHits.map((h) => h.normalized_value);
  for (const m of attrMaterials) {
    if (!dict.byKind.get("material")?.get(lower(m)) && m.trim()) unmapped.push({ kind: "material", raw: m.trim() });
  }

  // ── Themes / Characters / Licenses (corpus-wide) ──
  const theme = findInText(dict, "theme", corpus).map((h) => h.normalized_value);
  const character_name = findInText(dict, "character", corpus).map((h) => h.normalized_value);
  const license = findInText(dict, "license", corpus).map((h) => h.normalized_value);

  // ── Occasions / Holidays ──
  const occasion = findInText(dict, "occasion", corpus).map((h) => h.normalized_value);
  const holiday = findInText(dict, "holiday", corpus).map((h) => h.normalized_value);

  // ── Brand (first match wins) ──
  const brandHit = findFirst(dict, "brand", corpus);
  const brand = brandHit?.normalized_value ?? null;

  // ── Audience / Age (costume-focused but useful elsewhere) ──
  const audienceHit = findFirst(dict, "audience", title);
  const audience_gender =
    audienceHit?.normalized_value === "Men" || audienceHit?.normalized_value === "Boys" ? "Male" :
    audienceHit?.normalized_value === "Women" || audienceHit?.normalized_value === "Girls" ? "Female" :
    audienceHit?.normalized_value === "Unisex" ? "Unisex" : null;
  const ageHit = findFirst(dict, "age_group", title);
  const age_group = ageHit?.normalized_value ?? null;

  // ── Product type (use explicit dict, prefer matches in title over category) ──
  const typeHit = findFirst(dict, "product_type", title) ?? findFirst(dict, "product_type", categorySlugs.join(" "));
  const product_type_norm = typeHit?.normalized_value ?? null;

  // ── Balloon-specific ──
  let balloon_type: string | null = null;
  let inflation_type: string | null = null;
  if (fam.isBalloon) {
    if (/\bfoil\b|\bmylar\b/i.test(corpus)) balloon_type = "Foil";
    else if (/\blatex\b/i.test(corpus)) balloon_type = "Latex";
    else if (/\bbubble\b/i.test(corpus)) balloon_type = "Bubble";
    if (/\bair[- ]?fill\b/i.test(corpus)) inflation_type = "Air-fill Only";
    else if (/\bhelium\b/i.test(corpus)) inflation_type = "Helium";
  }

  const tags_norm = dedupe([...tags, ...theme, ...occasion]);

  // ── Confidence: rough score based on how many fields filled ──
  let filled = 0, total = 6;
  if (color_family.length) filled++;
  if (size_norm.length) filled++;
  if (theme.length || license.length) filled++;
  if (occasion.length) filled++;
  if (product_type_norm) filled++;
  if (brand || material.length) filled++;
  const confidence = Math.round((filled / total) * 100) / 100;

  return {
    sku,
    brand,
    product_type_norm,
    color_family: dedupe(color_family),
    color_exact: dedupe(color_exact),
    size_norm,
    size_group,
    pack_count: extractPackCount(corpus),
    material: dedupe(material),
    theme: dedupe(theme),
    character_name: dedupe(character_name),
    license: dedupe(license),
    occasion: dedupe(occasion),
    holiday: dedupe(holiday),
    audience_gender,
    age_group,
    balloon_type,
    inflation_type,
    tags_norm,
    unmapped,
    confidence,
  };
}