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