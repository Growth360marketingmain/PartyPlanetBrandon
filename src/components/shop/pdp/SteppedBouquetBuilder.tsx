import { Check, MapPin, Store, Truck } from "lucide-react";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import { isDeliveryZip } from "@/lib/woo";

/**
 * Rule-driven bouquet selection model shared by the builder, preview and cart.
 *
 * Choice list is composed dynamically from `rule`:
 *   • Topper      — single choice, or N ordered picks (sequential mode)
 *   • Stars       — only when rule.star_count > 0
 *   • Latex       — exact-count picker with per-color qty
 *   • Treatment   — only when rule.treatment_enabled
 *   • Weight
 *   • Bag         — only when rule.bag_included (always included)
 *   • Fulfillment — pickup vs local delivery (writes to FulfillmentProvider)
 */


export type FulfillmentChoice =
  | { method: "pickup" }
  | { method: "delivery"; zip: string }
  | null;

export type SteppedSelection = {
  topper: SlotItem[];
  stars: SlotItem[];
  /** Latex picks: actual latex products with quantities (one entry per balloon). */
  latex: SlotItem[];
  weight: SlotItem[];
  treatment: boolean | null;
  fulfillment: FulfillmentChoice;
};

export const emptySteppedSelection: SteppedSelection = {
  topper: [], stars: [], latex: [], weight: [],
  treatment: null, fulfillment: null,
};

/* ─────────────────────────  Step config helpers  ───────────────────────── */

export type StepKind =
  | { kind: "topper"; index: number; label: string }
  | { kind: "star" }
  | { kind: "latex" }
  | { kind: "treatment" }
  | { kind: "weight" }
  | { kind: "bag" }
  | { kind: "fulfillment" }
  | { kind: "review" };

export function buildStepList(rule: BouquetRule): StepKind[] {
  const list: StepKind[] = [];
  if (rule.topper_count > 0) {
    if (rule.topper_pick_mode === "sequential" && rule.topper_count > 1) {
    for (let i = 0; i < rule.topper_count; i++) {
      const label = rule.topper_pool_labels[i] ?? `Topper ${i + 1}`;
      list.push({ kind: "topper", index: i, label });
    }
    } else {
      list.push({ kind: "topper", index: 0, label: rule.topper_count > 1 ? "Toppers" : "Topper" });
    }
  }
  if (rule.star_count > 0) list.push({ kind: "star" });
  if (rule.latex_count > 0) list.push({ kind: "latex" });
  if (rule.treatment_enabled) list.push({ kind: "treatment" });
  if (rule.weight_count > 0) list.push({ kind: "weight" });
  if (rule.bag_included) list.push({ kind: "bag" });
  list.push({ kind: "fulfillment" });
  list.push({ kind: "review" });
  return list;
}

export function isStepDone(s: StepKind, rule: BouquetRule, sel: SteppedSelection): boolean {
  switch (s.kind) {
    case "topper":
      if (rule.topper_pick_mode === "sequential" && rule.topper_count > 1) {
        return !!sel.topper[s.index];
      }
      return sel.topper.length >= rule.topper_count;
    case "star": return sel.stars.length >= rule.star_count;
    case "latex": return sel.latex.length >= rule.latex_count;
    case "treatment": return sel.treatment !== null;
    case "weight": return sel.weight.length >= rule.weight_count;
    case "bag": return true;
    case "fulfillment":
      if (!sel.fulfillment) return false;
      if (sel.fulfillment.method === "delivery") {
        return sel.fulfillment.zip.length === 5 && isDeliveryZip(sel.fulfillment.zip);
      }
      return true;
    case "review": return false;
  }
}

/* ───────────────────────────────  Exports  ─────────────────────────────── */

/** True when every required step is satisfied. */
export function isSteppedSelectionComplete(rule: BouquetRule, sel: SteppedSelection): boolean {
  const list = buildStepList(rule);
  return list
    .filter((s) => s.kind !== "review")
    .every((s) => isStepDone(s, rule, sel));
}

/** Count of completed steps + total (mobile progress bar). */
export function steppedProgress(rule: BouquetRule, sel: SteppedSelection): { done: number; total: number } {
  const requiredSteps = buildStepList(rule).filter((step) => step.kind !== "review");
  const done = requiredSteps.filter((step) => isStepDone(step, rule, sel)).length;
  return { done, total: requiredSteps.length };
}

/** Add-on price totals for cart pricing. */
export function steppedExtras(rule: BouquetRule, sel: SteppedSelection) {
  // Bouquets are flat-priced — only the transport bag and optional treatment add to the total.
  const bagTotal = rule.bag_included && rule.bag_woo_product_id
    ? (rule.bag_unit_price || 0) * (rule.bag_count || 1)
    : 0;
  const treatmentTotal = sel.treatment && rule.treatment_enabled
    ? rule.treatment_flat_price + rule.treatment_per_balloon_price * (sel.latex.length || rule.latex_count || 0)
    : 0;
  return { bagTotal, treatmentTotal, total: bagTotal + treatmentTotal };
}

/** Group latex picks by product for summary/cart rendering. */
export function steppedLatexGroups(sel: SteppedSelection): { item: SlotItem; count: number }[] {
  const m = new Map<string, { item: SlotItem; count: number }>();
  for (const it of sel.latex) {
    const g = m.get(it.id);
    if (g) g.count += 1; else m.set(it.id, { item: it, count: 1 });
  }
  return [...m.values()];
}

export function groupSelection(items: SlotItem[]): { item: SlotItem; count: number }[] {
  const groups = new Map<string, { item: SlotItem; count: number }>();
  for (const item of items) {
    const existing = groups.get(item.id);
    if (existing) existing.count += 1;
    else groups.set(item.id, { item, count: 1 });
  }
  return [...groups.values()];
}

/** Convert selection → cart line item meta. */
export function steppedSelectionToCartMeta(rule: BouquetRule, sel: SteppedSelection) {
  const meta: Array<{ key: string; label: string; value: string }> = [];
  if (sel.topper.length) {
    meta.push({
      key: "topper",
      label: rule.topper_count > 1 ? `Toppers (${sel.topper.length})` : "Topper",
      value: sel.topper.map((i) => i.name).join(" + "),
    });
  }
  if (sel.stars.length) {
    const groups = new Map<string, number>();
    sel.stars.forEach((s) => groups.set(s.name, (groups.get(s.name) ?? 0) + 1));
    meta.push({
      key: "stars",
      label: `Stars (${sel.stars.length})`,
      value: [...groups.entries()].map(([n, c]) => (c > 1 ? `${c}× ${n}` : n)).join(", "),
    });
  }
  if (sel.latex.length) {
    const groups = steppedLatexGroups(sel);
    meta.push({
      key: "latex",
      label: `Latex balloons (${sel.latex.length})`,
      value: groups.map((g) => (g.count > 1 ? `${g.count}× ${g.item.name}` : g.item.name)).join(", "),
    });
  }
  if (sel.weight.length) {
    meta.push({ key: "weight", label: "Weight", value: sel.weight.map((i) => i.name).join(", ") });
  }
  if (rule.bag_included) {
    meta.push({
      key: "bag",
      label: `Transport bag × ${rule.bag_count}`,
      value: "Included",
    });
  }
  if (rule.treatment_enabled) {
    const treatmentTotal = sel.treatment
      ? rule.treatment_flat_price + rule.treatment_per_balloon_price * (sel.latex.length || rule.latex_count || 0)
      : 0;
    meta.push({
      key: "treatment",
      label: "Treatment",
      value: sel.treatment
        ? `Hi-Float (up to 3 days)${treatmentTotal > 0 ? ` · +$${treatmentTotal.toFixed(2)}` : ""}`
        : "None (6–8 hours)",
    });
  }
  if (sel.fulfillment) {
    meta.push({
      key: "fulfillment",
      label: "Fulfillment",
      value: sel.fulfillment.method === "delivery"
        ? `Local delivery — ZIP ${sel.fulfillment.zip}`
        : "In-store pickup",
    });
  }
  return meta;
}


/** Stable anchor id for a choice group, so "what's missing" can scroll to it. */
export function stepAnchorId(s: StepKind): string {
  return s.kind === "topper" ? "bq-choice-topper" : `bq-choice-${s.kind}`;
}

/** The first required choice that still needs an answer, with a shopper-facing prompt. */
export function firstMissingChoice(rule: BouquetRule, sel: SteppedSelection): { step: StepKind; label: string } | null {
  for (const step of buildStepList(rule)) {
    if (step.kind === "review" || isStepDone(step, rule, sel)) continue;
    switch (step.kind) {
      case "topper": {
        const left = rule.topper_count - sel.topper.length;
        return { step, label: rule.topper_count > 1 ? `Choose ${left} more topper${left === 1 ? "" : "s"}` : "Choose your topper" };
      }
      case "star": {
        const left = rule.star_count - sel.stars.length;
        const noun = rule.star_category_slugs.some((c) => /\bstar\b/i.test(c)) ? "star balloon" : "foil balloon";
        return { step, label: `Choose ${left} more ${noun}${left === 1 ? "" : "s"}` };
      }
      case "latex": {
        const left = rule.latex_count - sel.latex.length;
        return { step, label: `Choose ${left} more latex balloon${left === 1 ? "" : "s"}` };
      }
      case "treatment": return { step, label: "Choose how long it floats" };
      case "weight": return { step, label: "Choose your weight" };
      case "fulfillment":
        return { step, label: sel.fulfillment?.method === "delivery" ? "Enter your delivery ZIP" : "Choose pickup or delivery" };
      default: return { step, label: "Finish your bouquet" };
    }
  }
  return null;
}

/* ─── Fulfillment step (pickup vs delivery, with ZIP check) ─── */
export function FulfillmentStep({
  value, modes, onChange,
}: {
  value: FulfillmentChoice;
  modes: ("pickup" | "delivery")[];
  onChange: (v: FulfillmentChoice) => void;
}) {
  const method = value?.method ?? null;
  const zip = value?.method === "delivery" ? value.zip : "";
  const eligible = zip.length === 5 ? isDeliveryZip(zip) : false;
  const showPickup = modes.includes("pickup");
  const showDelivery = modes.includes("delivery");

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {showPickup && (
          <button type="button" aria-pressed={method === "pickup"} onClick={() => onChange({ method: "pickup" })}
            className={"flex min-h-[4.5rem] flex-col gap-1 rounded-2xl border p-4 text-left transition-[border-color,box-shadow] " +
              (method === "pickup"
                ? "border-sage bg-card shadow-[0_0_0_1px_hsl(var(--sage))]"
                : "border-border-subtle bg-card hover:border-foreground/25")}>
            <span className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
              <Store className="h-4 w-4" /> In-store pickup
              {method === "pickup" && <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-sage text-sage-foreground"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>}
            </span>
            <span className="text-[13px] text-muted-foreground">
              Free · usually ready in 24 hours
            </span>
          </button>
        )}
        {showDelivery && (
          <button type="button" aria-pressed={method === "delivery"} onClick={() => onChange({ method: "delivery", zip })}
            className={"flex min-h-[4.5rem] flex-col gap-1 rounded-2xl border p-4 text-left transition-[border-color,box-shadow] " +
              (method === "delivery"
                ? "border-sage bg-card shadow-[0_0_0_1px_hsl(var(--sage))]"
                : "border-border-subtle bg-card hover:border-foreground/25")}>
            <span className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
              <Truck className="h-4 w-4" /> Local delivery
              {method === "delivery" && <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-sage text-sage-foreground"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>}
            </span>
            <span className="text-[13px] text-muted-foreground">
              Within 75 driving miles · address-based rate
            </span>
          </button>
        )}
      </div>
      {method === "delivery" && (
        <div className="rounded-2xl border border-border-subtle bg-card p-4">
          <label className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
            <MapPin className="h-3 w-3" /> Delivery ZIP
          </label>
          <input
            inputMode="numeric"
            autoComplete="postal-code"
            aria-describedby="delivery-zip-status"
            aria-label="Delivery ZIP"
            placeholder="33602"
            value={zip}
            onChange={(e) => onChange({ method: "delivery", zip: e.target.value.replace(/\D/g, "").slice(0, 5) })}
            className="mt-1.5 h-11 w-full rounded-xl border border-border-subtle bg-card px-3 text-[16px] tabular-nums focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20" />
          {zip.length === 5 && (
            <p id="delivery-zip-status" aria-live="polite" className={"mt-2 text-[13px] leading-snug " + (eligible ? "text-sage" : "text-destructive")}>
              {eligible ? `ZIP ${zip} entered — enter your full address at checkout to confirm delivery within 75 driving miles and the exact fee.` : "Enter a valid 5-digit ZIP."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

