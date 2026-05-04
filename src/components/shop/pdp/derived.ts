import type { Product } from "@/lib/woo";

/**
 * Deterministic helpers for fields that exist in WooCommerce but aren't on the
 * placeholder Product type yet (sku, brand, weight, sold/viewing counts, etc).
 * When the live REST integration lands, swap these for `product.sku`,
 * `product.brand`, `product.attributes`, etc.
 */

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

const pick = <T,>(s: string, arr: T[]) => arr[hash(s) % arr.length];

const BRANDS = ["Babyhug", "Festivo", "Lumen & Co.", "Northbloom", "Maison Fete", "Studio Hue"];

export const getProductSku = (p: Product) => {
  const n = (hash(p.id) % 900000) + 100000;
  return `${n}-${(hash(p.slug) % 90) + 10}`;
};

export const getProductBrand = (p: Product) => pick(p.id, BRANDS);

export const getSoldRecently = (p: Product) => (hash(p.id + "sold") % 28) + 6; // 6-33
export const getViewingNow = (p: Product) => (hash(p.id + "view") % 50) + 12; // 12-61

export const getItemNumber = (p: Product) => 40000 + (hash(p.id) % 9999);
export const getWeightLb = (p: Product) => (((hash(p.id + "wt") % 200) + 5) / 10).toFixed(1);

// ----------------------------------------------------------------------------
// Product type profile
// ----------------------------------------------------------------------------
// Different SKUs need different info (a latex balloon pack vs. a tent rental
// vs. a custom-printed banner). We classify with a simple keyword pass over
// name + category + short description and return a profile that drives the
// PDP info column.

export type ProductKind =
  | "balloon"
  | "rental"
  | "custom"
  | "delivery"
  | "costume"
  | "tableware"
  | "decor"
  | "general";

const KIND_RULES: Array<{ kind: ProductKind; re: RegExp }> = [
  { kind: "rental", re: /\b(rental|rent|hire|tent|chair|table rental|bounce house|inflatable rental)\b/i },
  { kind: "custom", re: /\b(custom|personali[sz]ed|monogram|name banner|custom print|made to order)\b/i },
  { kind: "delivery", re: /\b(delivery|same[- ]day|tampa|local delivery)\b/i },
  { kind: "balloon", re: /\b(balloon|mylar|latex|foil|helium|bouquet|airwalker)\b/i },
  { kind: "costume", re: /\b(costume|wig|mask|cape|wings|tiara)\b/i },
  { kind: "tableware", re: /\b(plate|napkin|cup|cutlery|tableware|utensil)\b/i },
  { kind: "decor", re: /\b(banner|garland|streamer|backdrop|centerpiece|confetti|decor)\b/i },
];

export const getProductKind = (p: Product): ProductKind => {
  const hay = `${p.name} ${p.category} ${p.categoryLabel} ${p.shortDescription}`;
  for (const { kind, re } of KIND_RULES) if (re.test(hay)) return kind;
  return "general";
};

export interface ProductProfile {
  kind: ProductKind;
  badge: string; // small eyebrow above title (overrides categoryLabel emphasis if set)
  fulfillment: {
    primary: string; // headline line, e.g. "Ships within 24 hrs"
    secondary?: string; // smaller helper line
    tone: "stock" | "rental" | "custom" | "delivery";
  };
  highlights: string[];
  showVariants: boolean;
  showWeight: boolean;
  ctaPrimaryLabel: string; // override for "Add to cart" if needed
  ctaSecondaryLabel: string; // override for "Buy it now"
  meta: Array<"sku" | "brand" | "return" | "lead-time" | "rental-window">;
}

export const getProductProfile = (p: Product): ProductProfile => {
  const kind = getProductKind(p);
  switch (kind) {
    case "balloon":
      return {
        kind,
        badge: p.categoryLabel,
        fulfillment: {
          primary: "Inflated on request · Pickup or local delivery",
          secondary: "Order by 12pm for same-day Tampa pickup",
          tone: "stock",
        },
        highlights: [
          "Premium latex / foil — long float time with helium",
          "Hand-tied bouquets available at checkout",
          "Vivid, photo-ready color match",
          "Pickup ready in 2 hrs or same-day Tampa delivery",
        ],
        showVariants: true,
        showWeight: false,
        ctaPrimaryLabel: "Add to cart",
        ctaSecondaryLabel: "Buy it now — let's party",
        meta: ["sku", "brand", "return"],
      };
    case "rental":
      return {
        kind,
        badge: "Rental",
        fulfillment: {
          primary: "Reserve your dates at checkout",
          secondary: "Delivery, setup & teardown included in Tampa Bay",
          tone: "rental",
        },
        highlights: [
          "Professional setup & teardown by our crew",
          "Sanitized and inspected between every event",
          "Flexible 4-hour, full-day, and weekend windows",
          "Damage waiver available — no surprises",
        ],
        showVariants: true,
        showWeight: false,
        ctaPrimaryLabel: "Reserve this rental",
        ctaSecondaryLabel: "Check availability",
        meta: ["sku", "rental-window", "return"],
      };
    case "custom":
      return {
        kind,
        badge: "Custom-made",
        fulfillment: {
          primary: "Made to order · 3–5 business day lead time",
          secondary: "We'll email a proof for approval before printing",
          tone: "custom",
        },
        highlights: [
          "Personalized with your names, dates or colors",
          "Free digital proof before we print",
          "High-resolution print, fade-resistant inks",
          "Rush production available — ask at checkout",
        ],
        showVariants: true,
        showWeight: false,
        ctaPrimaryLabel: "Start your custom order",
        ctaSecondaryLabel: "Add to cart",
        meta: ["sku", "lead-time"],
      };
    case "delivery":
      return {
        kind,
        badge: "Local delivery",
        fulfillment: {
          primary: "Same-day Tampa Bay delivery",
          secondary: "Order by 12pm for delivery today",
          tone: "delivery",
        },
        highlights: [
          "Same-day delivery across the Tampa Bay area",
          "Live tracking from our shop to your door",
          "Contactless drop-off available",
          "Pickup option always available in store",
        ],
        showVariants: true,
        showWeight: true,
        ctaPrimaryLabel: "Add to cart",
        ctaSecondaryLabel: "Buy it now",
        meta: ["sku", "brand", "return"],
      };
    case "costume":
      return {
        kind,
        badge: p.categoryLabel,
        fulfillment: {
          primary: `Ships within 24 hrs`,
          secondary: "Free returns within 30 days · unworn with tags",
          tone: "stock",
        },
        highlights: [
          "True-to-size fit with full size guide",
          "Quality fabrics — comfortable for all-night wear",
          "Mix-and-match accessories sold separately",
          "Free 30-day returns",
        ],
        showVariants: true,
        showWeight: false,
        ctaPrimaryLabel: "Add to cart",
        ctaSecondaryLabel: "Buy it now",
        meta: ["sku", "brand", "return"],
      };
    case "tableware":
      return {
        kind,
        badge: p.categoryLabel,
        fulfillment: {
          primary: "Ships within 24 hrs",
          secondary: "Bundle with napkins and cups to save",
          tone: "stock",
        },
        highlights: [
          "Coordinated across plates, napkins and cups",
          "Sturdy, food-safe materials",
          "Sized for full meals, not just appetizers",
          "Recyclable packaging",
        ],
        showVariants: false,
        showWeight: true,
        ctaPrimaryLabel: "Add to cart",
        ctaSecondaryLabel: "Buy it now",
        meta: ["sku", "brand", "return"],
      };
    case "decor":
      return {
        kind,
        badge: p.categoryLabel,
        fulfillment: {
          primary: "Ships within 24 hrs",
          secondary: "Reusable — store flat for next year",
          tone: "stock",
        },
        highlights: [
          "Photo-ready styling out of the box",
          "Easy 5-minute setup, no extra hardware",
          "Reusable for your next event",
          "Color-matched to our balloon collection",
        ],
        showVariants: true,
        showWeight: true,
        ctaPrimaryLabel: "Add to cart",
        ctaSecondaryLabel: "Buy it now",
        meta: ["sku", "brand", "return"],
      };
    default:
      return {
        kind,
        badge: p.categoryLabel,
        fulfillment: {
          primary: "Ships within 24 hrs",
          secondary: "Free pickup at our Tampa shop",
          tone: "stock",
        },
        highlights: getHighlights(p),
        showVariants: true,
        showWeight: true,
        ctaPrimaryLabel: "Add to cart",
        ctaSecondaryLabel: "Buy it now — let's party",
        meta: ["sku", "brand", "return"],
      };
  }
};

export const getStockNumbers = (p: Product) => {
  const total = 80 + (hash(p.id + "stk") % 200);
  const sold = 20 + (hash(p.id + "sld") % 60);
  const available = Math.max(2, total - sold);
  return { available, sold, total };
};

export const getHighlights = (p: Product): string[] => {
  // Try to derive bullets from short description (split on ". " or newlines).
  const raw = p.shortDescription
    .split(/\n|\.\s+/)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter((s) => s.length > 6);
  if (raw.length >= 3) return raw.slice(0, 5);
  // Fallback set tailored to celebration goods.
  return [
    "Premium materials, party-ready straight out of the box",
    "Vivid colors that photograph beautifully",
    "Designed and tested by event stylists",
    "Ships same business day from Tampa",
    "Loved by 10,000+ celebrations and counting",
  ];
};

export const getKeyBenefits = (p: Product): string[] => [
  "Hand-finished detailing for a high-end, photo-ready look.",
  "Reinforced construction for setup, transport and re-use.",
  "Color-matched across the full Party Planet collection.",
  "Backed by our 30-day satisfaction guarantee.",
  "Sustainably sourced packaging — fully recyclable.",
];