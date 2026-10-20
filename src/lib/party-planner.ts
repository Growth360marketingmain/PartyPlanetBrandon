import type { Product } from "@/lib/woo";

export type PlanSlot = "plates" | "cups" | "napkins" | "decor" | "balloons" | "favors";

export const SLOTS: Array<{ slot: PlanSlot; label: string; term: string; perGuest: boolean; essential: boolean }> = [
  { slot: "plates", label: "Plates", term: "plates", perGuest: true, essential: true },
  { slot: "cups", label: "Cups", term: "cups", perGuest: true, essential: true },
  { slot: "napkins", label: "Napkins", term: "napkins", perGuest: true, essential: true },
  { slot: "decor", label: "Decorations", term: "banner", perGuest: false, essential: false },
  { slot: "balloons", label: "Latex balloons", term: "latex balloons", perGuest: false, essential: false },
  { slot: "favors", label: "Party favors", term: "favors", perGuest: false, essential: false },
];

export const OCCASIONS = ["Birthday", "Baby Shower", "Gender Reveal", "Graduation", "Halloween", "Bridal Shower", "Wedding", "Anniversary", "Retirement", "Christmas"];
export const COLORS = ["Pink", "Blue", "Gold", "Silver", "Black", "Red", "Purple", "Green", "Orange", "White", "Rainbow"];

/** Count printed in a product name ("8ct", "16 Count", "Pack of 24"); 8 when unknown. */
export function packSize(name: string): number {
  const m = name.match(/(\d+)\s*(?:ct\b|count\b|pc\b|pcs\b|pk\b|pack\b)/i) ?? name.match(/pack of\s*(\d+)/i);
  const n = m ? Number(m[1]) : 8;
  return n > 0 && n <= 500 ? n : 8;
}

export const packsNeeded = (guests: number, name: string) => Math.max(1, Math.ceil(guests / packSize(name)));

export type PlanLine = { slot: PlanSlot; product: Product; quantity: number };

const priceOf = (p: Product) => p.salePrice ?? p.price;

/**
 * Pick the first candidate for every slot, sized for the guest count, then
 * drop optional slots (most expensive first) until the plan fits the budget.
 */
export function buildPartyPlan(
  input: { guests: number; budget?: number | null },
  candidates: Partial<Record<PlanSlot, Product[]>>,
  picks: Partial<Record<PlanSlot, number>> = {},
): { lines: PlanLine[]; total: number; overBudget: boolean } {
  let lines: PlanLine[] = [];
  for (const s of SLOTS) {
    const list = candidates[s.slot] ?? [];
    if (!list.length) continue;
    const product = list[(picks[s.slot] ?? 0) % list.length];
    lines.push({ slot: s.slot, product, quantity: s.perGuest ? packsNeeded(input.guests, product.name) : 1 });
  }
  const sum = (ls: PlanLine[]) => Math.round(ls.reduce((t, l) => t + priceOf(l.product) * l.quantity, 0) * 100) / 100;
  const budget = input.budget && input.budget > 0 ? input.budget : null;
  if (budget) {
    const optional = lines
      .filter((l) => !SLOTS.find((s) => s.slot === l.slot)!.essential)
      .sort((a, b) => priceOf(b.product) * b.quantity - priceOf(a.product) * a.quantity);
    for (const o of optional) {
      if (sum(lines) <= budget) break;
      lines = lines.filter((l) => l !== o);
    }
  }
  const total = sum(lines);
  return { lines, total, overBudget: budget != null && total > budget };
}
