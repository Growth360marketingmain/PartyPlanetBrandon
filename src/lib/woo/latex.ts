import type { Product } from "./types";

type LatexInput = Pick<Product, "categorySlugs" | "categoryNames" | "name" | "shortDescription" | "description">;

const hasCat = (p: LatexInput, re: RegExp) => {
  const bag = [...(p.categorySlugs ?? []), ...(p.categoryNames ?? [])]
    .filter(Boolean)
    .map((s) => s.toLowerCase());
  return bag.some((s) => re.test(s));
};

/**
 * True when the product is a latex balloon (bag / bulk / dozen / helium-filled
 * single) — anything in a latex category and NOT a bouquet or mylar/foil.
 */
export function isLatexBalloon(p: LatexInput): boolean {
  if (!p) return false;
  if (hasCat(p, /mylar|foil|bouquet/)) return false;
  if (hasCat(p, /latex/)) return true;
  // Fallback: name mentions latex explicitly (rare, catches misclassified rows)
  return /\blatex\b/i.test(p.name ?? "");
}

/**
 * Latex products sold flat by the bag/bulk (helium NOT included).
 * These trigger the "helium not included" messaging.
 */
export function isLatexBagProduct(p: LatexInput): boolean {
  if (!isLatexBalloon(p)) return false;
  const name = (p.name ?? "").toLowerCase();
  // Pre-inflated singles / dozens / half-dozens are explicitly helium-filled
  // and should NOT show the "bag doesn't include helium" note.
  if (isHeliumFilledLatex(p)) return false;
  // Everything else in a latex category is treated as bag/bulk product.
  return true;
}

/**
 * Latex products sold pre-inflated with helium (single balloon, half dozen,
 * dozen deals). These trigger the "weights sold separately" note.
 */
export function isHeliumFilledLatex(p: LatexInput): boolean {
  if (!p) return false;
  if (hasCat(p, /mylar|foil|bouquet/)) return false;
  const hay = `${p.name ?? ""} ${p.shortDescription ?? ""}`.toLowerCase();
  // Explicit helium-filled indicators
  if (/helium[-\s]?filled|helium[-\s]?inflated|pre[-\s]?inflated/.test(hay)) return true;
  // Dozen / half-dozen deals framed around helium latex
  if (/(single|dozen|half[-\s]?dozen)/.test(hay) && /helium/.test(hay)) return true;
  return false;
}