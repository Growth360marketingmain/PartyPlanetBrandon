// Server-side pricing for bouquet add-ons (transport bag + Hi-Float
// treatment). The Woo product price is the base bouquet; these extras are
// added as explicit fee lines so the charged total never depends on the
// browser's price.

export const BAG_UNIT_PRICE = 1;
export const TREATMENT_PER_BALLOON = 0.6;
/** Hi-Float SKUs whose Woo price already includes treatment. */
export const TREATMENT_INCLUDED_IDS = new Set([66055, 66057, 66047, 66049]);

export type Customization = { key?: string; label?: string; value?: string };
export type RuleOverride = { bag_unit_price?: number; treatment_per_balloon_price?: number; treatment_flat_price?: number };

const countFrom = (label: string | undefined, fallback: number) => {
  const m = String(label ?? "").match(/[×x(]\s*(\d{1,3})/i);
  const n = m ? Number(m[1]) : fallback;
  return Math.min(50, Math.max(0, Number.isFinite(n) ? n : fallback));
};

export function bouquetAddonCents(
  productId: number,
  customizations: Customization[] | undefined,
  override?: RuleOverride | null,
): { bagCents: number; treatmentCents: number } {
  const list = Array.isArray(customizations) ? customizations : [];
  const find = (k: string) => list.find((c) => c?.key === k);
  const bag = find("bag");
  const treatment = find("treatment");
  const latex = find("latex");

  let bagCents = 0;
  if (bag) {
    const unit = override?.bag_unit_price ?? BAG_UNIT_PRICE;
    bagCents = Math.round(unit * countFrom(bag.label, 1) * 100);
  }

  let treatmentCents = 0;
  const treated = treatment && /^\s*hi-?float/i.test(String(treatment.value ?? ""));
  if (treated && !TREATMENT_INCLUDED_IDS.has(productId)) {
    const per = override?.treatment_per_balloon_price ?? TREATMENT_PER_BALLOON;
    const flat = override?.treatment_flat_price ?? 0;
    const n = countFrom(latex?.label, 0);
    treatmentCents = Math.round((flat + per * n) * 100);
  }
  return { bagCents, treatmentCents };
}
