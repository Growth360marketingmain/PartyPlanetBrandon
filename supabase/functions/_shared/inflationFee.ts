// Server-side mirror of inflationTierForSize in src/lib/woo/mylar.ts.
// Keep both in sync. Used by checkout to charge the helium inflation fee
// from trusted product data (never from client-sent prices).

export type InflationTier =
  | "standard" | "super" | "jumbo" | "jumbo_plus"
  | "air_walker" | "airloonz" | "number" | "cube_diamond_orb"
  | "air_16_letter_number";

export const INFLATION_FEES: Record<InflationTier, number> = {
  standard: 1.5, super: 3.5, jumbo: 5.0, jumbo_plus: 7.0,
  air_walker: 5.0, airloonz: 5.0, number: 3.5, cube_diamond_orb: 3.0,
  air_16_letter_number: 0.5,
};

export const INFLATION_TIER_LABEL: Record<InflationTier, string> = {
  standard: "Standard", super: "Super", jumbo: "Jumbo", jumbo_plus: "Jumbo Plus",
  air_walker: "Air Walker", airloonz: "AirLoonz", number: "Number",
  cube_diamond_orb: "Cube / Diamond / Orb",
  air_16_letter_number: "Air-filled 16\"",
};

export function inflationTier(sizeRaw: string | null, name: string | null, categoryNames: string[]): InflationTier {
  if (isAir16LetterNumber(sizeRaw, name, categoryNames)) return "air_16_letter_number";
  for (const raw of categoryNames) {
    const c = (raw ?? "").toLowerCase().trim();
    if (!c) continue;
    if (/\b(cube[sz]?|diamond[sz]?|orb[sz]?)\b/.test(c)) return "cube_diamond_orb";
    if (/air ?loonz/.test(c)) return "airloonz";
    if (/air ?walker/.test(c)) return "air_walker";
    if (/\bnumber\b/.test(c)) return "number";
    if (/jumbo\s*\+|jumbo\s*plus/.test(c)) return "jumbo_plus";
    if (/\bjumbo\b/.test(c)) return "jumbo";
    if (/super\s*shape|\bsuper\b/.test(c)) return "super";
    if (/\bstandard\b/.test(c)) return "standard";
  }
  const hay = [sizeRaw ?? "", name ?? ""].join(" ").toLowerCase();
  if (/\b(cubez|diamondz|orbz)\b/.test(hay)) return "cube_diamond_orb";
  if (/air ?loonz/.test(hay)) return "airloonz";
  if (/air ?walker/.test(hay)) return "air_walker";
  if (/\bnumber\s+balloon|^number\b/.test(hay)) return "number";
  const s = (sizeRaw ?? "").toLowerCase().trim();
  if (s.includes("jumbo plus") || s.includes("jumbo+")) return "jumbo_plus";
  if (s.includes("jumbo")) return "jumbo";
  if (s.includes("super")) return "super";
  const nums = [...(sizeRaw ?? "").matchAll(/(\d{1,3})/g)].map((m) => Number(m[1]));
  const nameIn = [...(name ?? "").matchAll(/(\d{1,3})\s*(?:''|"|in\b|inch\b|inches\b)/gi)].map((m) => Number(m[1]));
  const inches = Math.max(...nums, ...nameIn, -Infinity);
  if (Number.isFinite(inches)) {
    if (inches >= 43) return "jumbo_plus";
    if (inches >= 36) return "jumbo";
    if (inches >= 20) return "super";
    if (inches >= 17) return "standard";
  }
  return "standard";
}

/**
 * True when the shopper chose "Inflated" (not "Non-inflated"/"Flat").
 * Word boundaries matter: "inFLATed" contains "flat", which previously made
 * every inflated choice look flat and dropped the helium fee.
 */
export function isInflatedChoice(value: unknown): boolean {
  const v = String(value ?? "");
  return /\binflated\b/i.test(v) && !/\bnon[-\s]?inflated\b|\buninflated\b|\bflat\b/i.test(v);
}

export function isMylarProduct(slugs: string[], names: string[], name: string): boolean {
  const s = slugs.map((x) => x.toLowerCase());
  if (s.includes("latex")) return false;
  if (s.some((x) => x.includes("mylar") || x.includes("foil"))) return true;
  if (s.includes("shapes") || s.includes("airloonz-airwalker")) return true;
  if (names.some((n) => /mylar|foil/i.test(n))) return true;
  return /(mylar|foil) balloon/i.test(name);
}

/**
 * 16" number and letter balloons are air-filled only (they don't float with
 * helium) and carry a $0.50 air-fill fee. Only exactly 16" letters/numbers.
 */
export function isAir16LetterNumber(
  sizeRaw: string | null | undefined,
  name: string | null | undefined,
  categoryNames: (string | null)[] | null | undefined,
): boolean {
  const n = String(name ?? "");
  const is16 = (t: string) => /(^|\D)16\s*(?:''|"|”|in\b|inch\b|inches\b|$)/i.test(t.trim());
  const sized16 = sizeRaw ? is16(String(sizeRaw)) : is16(n) || /(^|\D)16\s*(?:''|"|”|in\b|inch)/i.test(n);
  if (!sized16) return false;
  const hay = [n, ...(categoryNames ?? []).map((c) => String(c ?? ""))].join(" ").toLowerCase();
  return /\b(letters?|numbers?)\b/.test(hay);
}
