/**
 * Phase 1 client-side config for bouquet add-ons (ribbon + greeting card).
 * Phase 2 will promote these to columns on `bouquet_rules` so each bouquet
 * can override which ribbons/cards are offered and at what price.
 */

export type RibbonOption = {
  id: string;
  label: string;
  hex: string;
  /** Per-bouquet upcharge; 0 = included. */
  price?: number;
};

export type CardDesign = {
  id: string;
  label: string;
  /** Subtle preview hint (emoji or short copy). */
  hint: string;
};

export const RIBBON_OPTIONS: RibbonOption[] = [
  { id: "coordinating", label: "Coordinating (we choose)", hex: "#94a3b8" },
  { id: "white", label: "White", hex: "#f8fafc" },
  { id: "silver", label: "Silver", hex: "#cbd5e1" },
  { id: "gold", label: "Gold", hex: "#d4af37" },
  { id: "rose-gold", label: "Rose Gold", hex: "#e0a899" },
  { id: "red", label: "Red", hex: "#dc2626" },
  { id: "pink", label: "Pink", hex: "#ec4899" },
  { id: "blue", label: "Blue", hex: "#2563eb" },
  { id: "navy", label: "Navy", hex: "#1e3a8a" },
  { id: "purple", label: "Purple", hex: "#7c3aed" },
  { id: "green", label: "Green", hex: "#16a34a" },
  { id: "black", label: "Black", hex: "#0f172a" },
];

export const CARD_DESIGNS: CardDesign[] = [
  { id: "birthday", label: "Birthday", hint: "🎂" },
  { id: "celebration", label: "Celebration", hint: "🎉" },
  { id: "thank-you", label: "Thank You", hint: "💐" },
  { id: "love", label: "Love", hint: "💖" },
  { id: "congrats", label: "Congrats", hint: "🥂" },
  { id: "blank", label: "Blank", hint: "✉️" },
];

export const CARD_MESSAGE_MAX = 200;
/** Flat upcharge for adding a greeting card. Override per-bouquet in Phase 2. */
export const CARD_PRICE = 5;

export const DEFAULT_RIBBON: RibbonOption = RIBBON_OPTIONS[0];

export function findRibbon(id: string | null | undefined): RibbonOption | null {
  if (!id) return null;
  return RIBBON_OPTIONS.find((r) => r.id === id) ?? null;
}
export function findCardDesign(id: string | null | undefined): CardDesign | null {
  if (!id) return null;
  return CARD_DESIGNS.find((c) => c.id === id) ?? null;
}