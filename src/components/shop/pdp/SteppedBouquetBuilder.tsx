import { useCallback, useEffect, useId, useMemo, useState } from "react";
import {
  Check, ChevronDown, Loader2, Plus, Minus, X, Sparkles,
  ShoppingBasket, Scale, Wand2, CircleDot, Star, Truck, Store,
  ClipboardCheck, MapPin,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import { setPickQty } from "@/lib/bouquet-pick-qty";
import { bouquetLatexOptions } from "@/lib/bouquet-latex-options";
import SlotPickerModal from "./SlotPickerModal";
import BouquetColorPresets from "./BouquetColorPresets";
import { useFulfillment, isDeliveryZip } from "@/lib/woo";

/**
 * Rule-driven stepped bouquet builder.
 *
 * Step list is composed dynamically from `rule`:
 *   • Topper           — one step (single mode) or N steps (sequential mode)
 *   • Stars            — only when rule.star_count > 0
 *   • Latex            — exact-count picker with per-color qty
 *   • Treatment        — only when rule.treatment_enabled
 *   • Weight
 *   • Bag (confirm)    — only when rule.bag_included
 *   • Fulfillment      — pickup vs local delivery (writes to FulfillmentProvider)
 *   • Review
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

type Props = {
  rule: BouquetRule;
  selection: SteppedSelection;
  onChange: (s: SteppedSelection) => void;
};

type ItemKind = "topper" | "star" | "weight";
type PickerKind = ItemKind | "latex";

type ProductRow = {
  id: string | number;
  woo_id: string | number | null;
  name: string | null;
  main_image_url: string | null;
  price: string | number | null;
  sku: string | null;
  balloon_type: string | null;
  color_family: string[] | null;
  category_slugs: string[] | null;
};

/** Live category fetch — pulls whatever Woo currently has in the given category slugs. */
async function fetchProductsFromCategories(slugs: string[]): Promise<SlotItem[]> {
  const cleanSlugs = [...new Set((slugs ?? []).map((slug) => slug.trim()).filter(Boolean))];
  if (cleanSlugs.length === 0) return [];

  const { data, error } = await supabase
    .from("products")
    .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family, category_slugs")
    .eq("status", "publish")
    .neq("stock_status", "outofstock")
    .overlaps("category_slugs", cleanSlugs)
    .order("name", { ascending: true })
    .limit(500);

  if (error) {
    throw new Error(`Unable to load products for ${cleanSlugs.join(", ")}: ${error.message}`);
  }

  const unique = new Map<string, SlotItem>();
  for (const row of (data ?? []) as ProductRow[]) {
    const item = toSlotItem(row);
    if (item.woo_id > 0 && item.name) unique.set(item.id, item);
  }
  return [...unique.values()];
}

function toSlotItem(p: ProductRow): SlotItem {
  return {
    id: String(p.id),
    woo_id: Number(p.woo_id),
    name: String(p.name ?? ""),
    image: p.main_image_url ?? null,
    price: p.price != null ? Number(p.price) : null,
    sku: p.sku ?? null,
    color_family: Array.isArray(p.color_family) ? p.color_family : [],
  } as SlotItem;
}

/** Keep only $1.99 weights so the bouquet builder shows the standard option set. */
function filterWeightPool(items: SlotItem[]): SlotItem[] {
  return items.filter((p) => p.price != null && Math.abs(p.price - 1.99) < 0.005);
}

/** Exclude assortments, message/printed balloons, and items without an image from the latex pool. */
const LATEX_EXCLUDE_PATTERNS = [
  /assort/i,
  /assortment/i,
  /\bmixed\b/i,
  /\bvariety\b/i,
  /\bmulti[\s-]?pack\b/i,
  /happy birthday/i,
  /\bbirthday\b/i,
  /congrat/i,
  /anniversary/i,
  /thank you/i,
  /get well/i,
  /welcome/i,
  /retire/i,
  /graduat/i,
  /\bbaby\b.*(shower|boy|girl)/i,
];

/**
 * All bouquet builders must source latex from the 11-inch category only,
 * regardless of what the rule row specifies. Store rule: latex = 11" only.
 */
const LATEX_CATEGORY_SLUGS_OVERRIDE = ["11-inch"];

function filterImageless(items: SlotItem[]): SlotItem[] {
  return items.filter((p) => !!p.image);
}

/**
 * Per-rule topper pool overrides. Some bouquets require a specific size
 * within the topper category (e.g. Deluxe uses only 34" number balloons).
 */
const TOPPER_NAME_INCLUDE_BY_SLUG: Record<string, RegExp> = {
  "2-deluxe-occasion-bouquet": /\b34["'']?\b|\b34[-\s]?inch\b/i,
};

function filterTopperPool(items: SlotItem[], productSlug: string): SlotItem[] {
  // Keep items even without a main image — the picker renders a text tile so
  // shoppers still see every in-stock topper option.
  const re = TOPPER_NAME_INCLUDE_BY_SLUG[productSlug];
  if (!re) return items;
  return items.filter((p) => re.test(p.name || ""));
}

function filterLatexPool(items: SlotItem[]): SlotItem[] {
  return bouquetLatexOptions(items.filter((p) => {
    if (!p.image) return false;
    const name = p.name || "";
    // Hard-require 11-inch category tag if we have category info on the row.
    const cats = (p as any).category_slugs;
    if (Array.isArray(cats) && cats.length && !cats.includes("11-inch")) return false;
    return !LATEX_EXCLUDE_PATTERNS.some((re) => re.test(name));
  }));
}

/* ─────────────────────────  Step config helpers  ───────────────────────── */

type StepKind =
  | { kind: "topper"; index: number; label: string }
  | { kind: "star" }
  | { kind: "latex" }
  | { kind: "treatment" }
  | { kind: "weight" }
  | { kind: "bag" }
  | { kind: "fulfillment" }
  | { kind: "review" };

function buildStepList(rule: BouquetRule): StepKind[] {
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

function isStepDone(s: StepKind, rule: BouquetRule, sel: SteppedSelection): boolean {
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

function groupSelection(items: SlotItem[]): { item: SlotItem; count: number }[] {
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

/* ───────────────────────────  Main component  ──────────────────────────── */

export default function SteppedBouquetBuilder({ rule, selection, onChange }: Props) {
  const [items, setItems] = useState<Record<PickerKind, SlotItem[]>>({
    topper: [], star: [], weight: [], latex: [],
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [picker, setPicker] = useState<{ kind: PickerKind; topperIndex?: number } | null>(null);
  const { setMethod: setGlobalMethod, setZip: setGlobalZip } = useFulfillment();

  const categoryKey = useMemo(
    () => [
      rule.topper_category_slugs.join(","),
      rule.star_category_slugs.join(","),
      rule.weight_category_slugs.join(","),
      rule.latex_category_slugs.join(","),
      String(rule.star_count),
    ].join("|"),
    [
      rule.topper_category_slugs,
      rule.star_category_slugs,
      rule.weight_category_slugs,
      rule.latex_category_slugs,
      rule.star_count,
    ],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setLoadError(null);
      try {
        const [toppers, stars, weights, latex] = await Promise.all([
          fetchProductsFromCategories(rule.topper_category_slugs),
          rule.star_count > 0
            ? fetchProductsFromCategories(rule.star_category_slugs)
            : Promise.resolve([]),
          fetchProductsFromCategories(rule.weight_category_slugs),
          fetchProductsFromCategories(LATEX_CATEGORY_SLUGS_OVERRIDE),
        ]);

        if (cancelled) return;
        setItems({
          topper: filterTopperPool(toppers, rule.product_slug),
          star: rule.star_category_slugs.includes("mylar")
            ? filterImageless(stars).filter((p: any) => isStandardMylarName(p?.name))
            : filterImageless(stars),
          weight: filterWeightPool(filterImageless(weights)),
          latex: filterLatexPool(latex),
        });
      } catch (error) {
        if (cancelled) return;
        setLoadError(error instanceof Error ? error.message : "Unable to load bouquet options.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, [categoryKey, reloadKey]);

  const set = useCallback(
    (patch: Partial<SteppedSelection>) => onChange({ ...selection, ...patch }),
    [onChange, selection],
  );

  // Hi-Float SKUs: treatment is baked into the price and cannot be toggled off.
  // Auto-select "on" the first time the builder mounts so the step never blocks
  // checkout.
  useEffect(() => {
    if (rule.treatment_locked_on && rule.treatment_enabled && selection.treatment === null) {
      onChange({ ...selection, treatment: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rule.treatment_locked_on, rule.treatment_enabled]);

  /* ───── add/remove handlers ───── */

  const addTopperAt = (index: number, item: SlotItem) => {
    const next = [...selection.topper];
    next[index] = item;
    // collapse holes
    set({ topper: next.filter(Boolean).slice(0, rule.topper_count) });
    setPicker(null);
  };
  const addTopperSingle = (item: SlotItem) => {
    // Append when there's room; when at capacity (e.g. single-slot "Change"),
    // drop the oldest so the new pick replaces it.
    const next = [...selection.topper, item].slice(-rule.topper_count);
    set({ topper: next });
    if (next.length >= rule.topper_count) setPicker(null);
  };
  const removeTopper = (i: number) => {
    const next = [...selection.topper];
    next.splice(i, 1);
    set({ topper: next });
  };

  const addWeight = (item: SlotItem) => {
    // Same as topper: allow "Change" to replace when already at capacity.
    const next = [...selection.weight, item].slice(-rule.weight_count);
    set({ weight: next });
    if (next.length >= rule.weight_count) setPicker(null);
  };

  const addLatex = (item: SlotItem) => {
    if (selection.latex.length >= rule.latex_count) return;
    const selectedStyles = new Set(selection.latex.map((picked) => picked.id));
    if (!selectedStyles.has(item.id) && selectedStyles.size >= rule.max_latex_colors) return;
    set({ latex: [...selection.latex, item] });
    setPicker(null);
  };
  const setLatexQty = (item: SlotItem, qty: number) => {
    const others = selection.latex.filter((picked) => picked.id !== item.id);
    const selectedStyles = new Set(others.map((picked) => picked.id));
    if (qty > 0 && !selectedStyles.has(item.id) && selectedStyles.size >= rule.max_latex_colors) return;
    set({ latex: setPickQty(selection.latex, item, qty, rule.latex_count) });
  };

  const addStar = (item: SlotItem) => {
    if (selection.stars.length >= rule.star_count) return;
    set({ stars: [...selection.stars, item] });
    setPicker(null);
  };
  const setStarQty = (item: SlotItem, qty: number) => {
    set({ stars: setPickQty(selection.stars, item, qty, rule.star_count) });
  };

  /* ───── step list + previous-step active gating ───── */

  const steps = useMemo(() => buildStepList(rule), [rule]);
  const stepsDone = useMemo(
    () => steps.map((step) => isStepDone(step, rule, selection)),
    [rule, selection, steps],
  );
  const starGroups = useMemo(() => groupSelection(selection.stars), [selection.stars]);
  const latexGroups = useMemo(() => groupSelection(selection.latex), [selection.latex]);

  /* ───── render ───── */

  return (
    <div className="space-y-3">
      {loading && (
        <div className="space-y-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border-subtle/70 bg-background">
              <div className="flex items-center gap-3.5 px-4 py-4">
                <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-foreground/5" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-44 animate-pulse rounded bg-foreground/5" />
                  <div className="h-2.5 w-32 animate-pulse rounded bg-foreground/5" />
                </div>
              </div>
            </div>
          ))}
          <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-foreground/45">
            <Loader2 className="h-3 w-3 animate-spin" /> Loading your balloon options…
          </p>
        </div>
      )}

      {!loading && loadError && (
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-destructive/5 p-5 text-center">
          <p className="text-sm font-semibold text-foreground">We couldn’t load the bouquet options.</p>
          <p className="mt-1 text-xs text-foreground/65">{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className="mt-4 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background transition-transform hover:-translate-y-0.5"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && steps.map((step, i) => {
        const n = i + 1;
        const done = stepsDone[i];
        const active = i === 0 || stepsDone[i - 1] || done;

        if (step.kind === "topper") {
          const sequential = rule.topper_pick_mode === "sequential" && rule.topper_count > 1;
          const item = sequential ? selection.topper[step.index] : null;
          return (
            <Step key={`t-${step.index}`} n={n} title={sequential ? step.label : "Pick your topper"}
              subtitle={sequential
                ? (item ? item.name : "Tap to choose")
                : `${selection.topper.length}/${rule.topper_count} · The star of your bouquet`}
              icon={<Sparkles className="h-4 w-4" />} done={done} active={active}>
              {sequential ? (
                <SinglePickCard
                  item={item ?? null}
                  onPick={() => setPicker({ kind: "topper", topperIndex: step.index })}
                  onRemove={() => removeTopper(step.index)}
                  placeholder={step.label}
                />
              ) : (
                <PickGrid
                  picks={selection.topper} max={rule.topper_count}
                  onAdd={() => setPicker({ kind: "topper" })}
                  onRemove={removeTopper} placeholder="Choose topper"
                />
              )}
            </Step>
          );
        }

        if (step.kind === "star") {
          const starIsStar = rule.star_category_slugs.some((s) => /\bstar\b/i.test(s));
          const starNoun = starIsStar ? "star" : "balloon";
          const starTitle = starIsStar ? "Pick your star balloons" : "Pick your standard mylars";
          return (
            <Step key="star" n={n} title={starTitle}
              subtitle={`${selection.stars.length}/${rule.star_count} ${starNoun}${rule.star_count === 1 ? "" : "s"} · any color mix`}
              icon={<Star className="h-4 w-4" />} done={done} active={active}>
              <QtyPicker
                groups={starGroups}
                totalSelected={selection.stars.length}
                totalMax={rule.star_count}
                maxStyles={rule.star_count}
                placeholder={starIsStar ? "Pick a star" : "Pick a mylar"}
                onAdd={() => setPicker({ kind: "star" })}
                onSetQty={setStarQty}
              />
            </Step>
          );
        }

        if (step.kind === "latex") {
          return (
            <Step key="latex" n={n} title="Pick your latex balloons"
              subtitle={`${selection.latex.length}/${rule.latex_count} balloons · up to ${rule.max_latex_colors} different style${rule.max_latex_colors === 1 ? "" : "s"}`}
              icon={<CircleDot className="h-4 w-4" />} done={done} active={active}>
              <BouquetColorPresets
                pool={items.latex}
                current={selection.latex}
                total={rule.latex_count}
                maxColors={rule.max_latex_colors}
                onApply={(picks) => set({ latex: picks })}
              />
              <QtyPicker
                groups={latexGroups}
                totalSelected={selection.latex.length}
                totalMax={rule.latex_count}
                maxStyles={rule.max_latex_colors}
                placeholder="Pick a latex balloon"
                onAdd={() => setPicker({ kind: "latex" })}
                onSetQty={setLatexQty}
              />
            </Step>
          );
        }

        if (step.kind === "treatment") {
          if (rule.treatment_locked_on) {
            return (
              <Step key="treatment" n={n} title="Hi-Float treatment"
                subtitle="Included with this bundle — floats up to 2 days"
                icon={<Wand2 className="h-4 w-4" />} done={true} active={active}>
                <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-muted/40 p-3.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold tracking-[-0.005em]">Hi-Float treatment included</p>
                    <p className="mt-0.5 text-[11px] text-foreground/60">
                      Every latex balloon in this bundle is treated so it floats up to 2 days.
                    </p>
                  </div>
                </div>
              </Step>
            );
          }
          return (
            <Step key="treatment" n={n} title="Hi-Float treatment"
              subtitle={`Untreated: 6–8 hrs · Treated: up to 2 days${rule.treatment_per_balloon_price ? ` · +$${rule.treatment_per_balloon_price.toFixed(2)} per latex balloon` : ""}`}
              icon={<Wand2 className="h-4 w-4" />} done={done} active={active}>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { key: false, label: "No treatment", sub: "Floats 6–8 hours" },
                  { key: true, label: "Add treatment", sub: "Floats up to 2 days" },
                ].map((opt) => {
                  const selected = selection.treatment === opt.key;
                  const surcharge = opt.key && rule.treatment_per_balloon_price
                    ? rule.treatment_per_balloon_price * (selection.latex.length || rule.latex_count || 0) : 0;
                  return (
                    <button key={String(opt.key)} type="button"
                      onClick={() => set({ treatment: opt.key })}
                      className={"group relative rounded-xl border p-3.5 text-left transition-all " +
                        (selected
                          ? "border-foreground bg-foreground text-background shadow-[0_4px_14px_hsl(var(--foreground)/0.18)]"
                          : "border-border-subtle bg-background hover:border-foreground/40 hover:shadow-sm")}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-semibold tracking-[-0.005em]">{opt.label}</p>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />}
                      </div>
                      <p className={"mt-1 text-[11px] " + (selected ? "text-background/75" : "text-foreground/70")}>
                        {opt.sub}
                      </p>
                      {surcharge > 0 && (
                        <p className={"mt-1.5 text-[11px] font-semibold tabular-nums " + (selected ? "text-background" : "text-foreground/80")}>
                          +${surcharge.toFixed(2)}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </Step>
          );
        }

        if (step.kind === "weight") {
          return (
            <Step key="weight" n={n} title="Pick your balloon weight"
              subtitle={`${selection.weight.length}/${rule.weight_count} · Anchors your bouquet`}
              icon={<Scale className="h-4 w-4" />} done={done} active={active}>
              <PickGrid
                picks={selection.weight} max={rule.weight_count}
                onAdd={() => setPicker({ kind: "weight" })}
                onRemove={(i) => set({ weight: selection.weight.filter((_, idx) => idx !== i) })}
                placeholder="Choose weight"
              />
            </Step>
          );
        }

        if (step.kind === "bag") {
          return (
            <Step key="bag" n={n} title="Required transport bag"
              subtitle={`${rule.bag_count} bag${rule.bag_count === 1 ? "" : "s"} · +$${(rule.bag_unit_price * rule.bag_count).toFixed(2)} · Added automatically`}
              icon={<ShoppingBasket className="h-4 w-4" />} done active={active}>
              <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-sage/25 bg-sage-soft/40 px-4 py-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-sage ring-1 ring-sage/25">
                    <ShoppingBasket className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </div>
                  <div className="leading-tight">
                    <p className="font-display text-[15px] font-medium tracking-[-0.01em] text-foreground">
                      Transport bag × {rule.bag_count}
                    </p>
                    <p className="mt-0.5 text-[11px] text-foreground/70">Keeps your bouquet photo-ready in transit.</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-sage/30 bg-background px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-sage">
                  Included
                </span>
              </div>
            </Step>
          );
        }

        if (step.kind === "fulfillment") {
          return (
            <Step key="fulfillment" n={n} title="Pickup or local delivery?"
              subtitle="Bouquets are local pickup or delivery only — shipping isn't available"
              icon={<Truck className="h-4 w-4" />} done={done} active={active}>
              <FulfillmentStep
                value={selection.fulfillment}
                modes={rule.fulfillment_modes}
                onChange={(f) => {
                  set({ fulfillment: f });
                  if (f?.method) setGlobalMethod(f.method);
                  if (f?.method === "delivery") setGlobalZip(f.zip);
                }}
              />
            </Step>
          );
        }

        // review
        return (
          <ReviewStep key="review" n={n} rule={rule} selection={selection} active={done || stepsDone[i - 1]} />
        );
      })}

      <SlotPickerModal
        open={!!picker}
        title={
          !picker ? "" :
          picker.kind === "topper"
            ? (picker.topperIndex != null
                ? (rule.topper_pool_labels[picker.topperIndex] ?? `Choose topper ${picker.topperIndex + 1}`)
                : "Choose a topper")
            : picker.kind === "star"
              ? (rule.star_category_slugs.some((s) => /\bstar\b/i.test(s)) ? "Choose a star balloon" : "Choose a standard mylar")
            : picker.kind === "latex" ? "Choose a latex balloon"
            : "Choose a balloon weight"
        }
        subtitle={
          !picker ? undefined :
          picker.kind === "star"
            ? (() => {
                const noun = rule.star_category_slugs.some((s) => /\bstar\b/i.test(s)) ? "star" : "mylar";
                const left = rule.star_count - selection.stars.length;
                return `${left} ${noun}${left === 1 ? "" : "s"} left`;
              })()
            : picker.kind === "latex"
            ? `${rule.latex_count - selection.latex.length} balloon${rule.latex_count - selection.latex.length === 1 ? "" : "s"} left`
            : undefined
        }
        colorFilter={picker?.kind === "star" || picker?.kind === "latex"}
        items={picker ? items[picker.kind] : []}
        selectedId={null}
        onClose={() => setPicker(null)}
        onPick={(item) => {
          if (!picker) return;
          if (picker.kind === "topper") {
            if (picker.topperIndex != null) addTopperAt(picker.topperIndex, item);
            else addTopperSingle(item);
          } else if (picker.kind === "star") addStar(item);
          else if (picker.kind === "latex") addLatex(item);
          else if (picker.kind === "weight") addWeight(item);
        }}
      />
    </div>
  );
}

/* ─────────────────────────────  Sub-components  ─────────────────────────── */

function Step({
  n, title, subtitle, icon, done, active, children,
}: {
  n: number; title: string; subtitle: string; icon: React.ReactNode;
  done?: boolean; active?: boolean; children: React.ReactNode;
}) {
  const contentId = useId();
  const muted = !active && !done;
  const [open, setOpen] = useState(Boolean(active || done));

  useEffect(() => {
    if (active && !done) setOpen(true);
  }, [active, done]);

  return (
    <div className={
      "overflow-hidden rounded-2xl border bg-background transition-all " +
      (done ? "border-sage/35"
        : muted ? "border-border-subtle/70 opacity-60"
          : "border-sage/30 shadow-[0_4px_18px_-8px_hsl(var(--sage)/0.28)] ring-1 ring-sage/10")
    }>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        disabled={muted}
        onClick={() => setOpen((value) => !value)}
        className={"flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-cream/30 disabled:cursor-not-allowed " +
          (open && !muted ? "border-b border-border-subtle/50" : "")}
      >
        <div className={
          "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold tabular-nums " +
          (done ? "bg-sage text-sage-foreground"
            : muted ? "border-2 border-border-subtle bg-background text-foreground/40"
              : "bg-sage text-sage-foreground")
        }>
          {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : n}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-2 font-display text-[16px] font-medium tracking-[-0.015em] text-foreground">
            <span className={done || !muted ? "text-sage" : "text-foreground/40"}>{icon}</span>
            {title}
          </p>
          <p className="mt-1 text-[11.5px] text-foreground/70">{subtitle}</p>
        </div>
        <ChevronDown className={"h-4 w-4 shrink-0 transition-transform " + (open ? "rotate-180 text-sage" : "text-foreground/35")} />
      </button>
      {open && (
        <div
          id={contentId}
          className="animate-in fade-in slide-in-from-top-1 bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--cream)/0.2))] p-4 duration-200 sm:p-5"
        >
          {children}
        </div>
      )}
    </div>
  );
}

function SinglePickCard({
  item, onPick, onRemove, placeholder,
}: {
  item: SlotItem | null; onPick: () => void; onRemove: () => void; placeholder: string;
}) {
  if (!item) {
    return (
      <button type="button" onClick={onPick}
        className="group flex aspect-square w-full max-w-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sage/35 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.35),hsl(var(--background)))] p-4 hover:border-sage hover:bg-sage-soft/30">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-banner text-sage ring-1 ring-sage/20">
          <Plus className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <span className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-sage">{placeholder}</span>
      </button>
    );
  }
  return (
    <div className="group relative aspect-square w-full max-w-[180px] overflow-hidden rounded-2xl border border-foreground/15 bg-background shadow-[0_6px_22px_-12px_hsl(var(--foreground)/0.28)]">
      {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-3" loading="lazy" />
        : <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground/40">No image</div>}
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-[linear-gradient(180deg,transparent_55%,hsl(var(--foreground)/0.55))] opacity-0 transition-opacity group-hover:opacity-100">
        <div className="pointer-events-auto mb-3 flex items-center gap-1.5">
          <button type="button" onClick={onPick}
            className="rounded-full bg-background/95 px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-md hover:bg-background">Change</button>
          <button type="button" aria-label="Remove" onClick={onRemove}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-background/95 text-foreground shadow-md hover:bg-foreground hover:text-background">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function PickGrid({
  picks, max, onAdd, onRemove, placeholder,
}: {
  picks: SlotItem[]; max: number; onAdd: () => void; onRemove: (i: number) => void; placeholder: string;
}) {
  if (max === 1) {
    return <SinglePickCard item={picks[0] ?? null} onPick={onAdd} onRemove={() => onRemove(0)} placeholder={placeholder} />;
  }
  const slots = Array.from({ length: max });
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
      {slots.map((_, i) => {
        const item = picks[i];
        if (!item) {
          return (
            <button key={i} type="button" onClick={onAdd}
              className="group flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-sage/30 bg-sage-soft/20 p-2 hover:border-sage hover:bg-sage-soft/40">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-banner text-sage ring-1 ring-sage/20">
                <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-sage">{placeholder}</span>
            </button>
          );
        }
        return (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-xl border border-foreground/25 bg-background">
            {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2.5" loading="lazy" />
              : <div className="flex h-full items-center justify-center text-[10px] text-foreground/40">No image</div>}
            <button type="button" aria-label="Remove" onClick={() => onRemove(i)}
              className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background opacity-0 group-hover:opacity-100">
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** Quantity-based picker (used for stars). */
function QtyPicker({
  groups, totalSelected, totalMax, maxStyles, placeholder, onAdd, onSetQty,
}: {
  groups: { item: SlotItem; count: number }[];
  totalSelected: number; totalMax: number; maxStyles: number;
  placeholder: string;
  onAdd: () => void; onSetQty: (item: SlotItem, qty: number) => void;
}) {
  const remaining = totalMax - totalSelected;
  const canAddStyle = groups.length < maxStyles && remaining > 0;
  return (
    <div className="space-y-3">
      {groups.length === 0 ? (
        <button type="button" onClick={onAdd}
          className="group flex aspect-square w-full max-w-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sage/35 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.35),hsl(var(--background)))] p-4 hover:border-sage hover:bg-sage-soft/30">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-banner text-sage ring-1 ring-sage/20">
            <Plus className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-sage">{placeholder}</span>
        </button>
      ) : (
        <ul className="space-y-2.5">
          {groups.map(({ item, count }) => (
            <li key={item.id}
              className="flex items-center gap-3.5 overflow-hidden rounded-2xl border border-foreground/15 bg-background p-2.5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream/30 ring-1 ring-border-subtle/70">
                {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" loading="lazy" />
                  : <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground/40">No image</div>}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 text-[12.5px] font-semibold leading-snug" title={item.name}>{item.name}</p>
                  <button type="button" aria-label="Remove" onClick={() => onSetQty(item, 0)}
                    className="shrink-0 rounded-full p-1 text-foreground/45 hover:bg-foreground/5 hover:text-foreground">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-foreground/45">Quantity</span>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label="Decrease" onClick={() => onSetQty(item, count - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-foreground/75 ring-1 ring-border-subtle hover:bg-foreground hover:text-background hover:ring-foreground">
                      <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                    <span className="min-w-[1.5rem] text-center text-[15px] font-bold tabular-nums">{count}</span>
                    <button type="button" aria-label="Increase" onClick={() => onSetQty(item, count + 1)} disabled={remaining <= 0}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background ring-1 ring-foreground disabled:cursor-not-allowed disabled:bg-foreground/15 disabled:text-foreground/35 disabled:ring-foreground/15">
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
          {canAddStyle && (
            <li>
              <button type="button" onClick={onAdd}
                className="group flex w-full items-center gap-3.5 rounded-2xl border-2 border-dashed border-sage/35 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.3),hsl(var(--background)))] p-2.5 text-left hover:border-sage hover:bg-sage-soft/30">
                <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-cream-banner text-sage ring-1 ring-sage/20">
                  <Plus className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <div className="leading-tight">
                  <p className="font-display text-[14px] font-medium text-foreground">Add another color</p>
                  <p className="mt-0.5 text-[11px] text-foreground/70">
                    {maxStyles - groups.length} {maxStyles - groups.length === 1 ? "slot" : "slots"} remaining
                  </p>
                </div>
              </button>
            </li>
          )}
        </ul>
      )}
      {groups.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle/70 bg-cream/30 px-3.5 py-2.5">
          <p className="text-[11.5px] text-foreground/65">
            <span className="font-bold text-foreground tabular-nums">{totalSelected}</span>
            <span className="text-foreground/45">/{totalMax}</span> balloons
            <span className="mx-2 text-foreground/30">•</span>
            <span className="font-bold text-foreground tabular-nums">{groups.length}</span>
            <span className="text-foreground/45">/{maxStyles}</span> colors
          </p>
        </div>
      )}
    </div>
  );
}

/* ─── Fulfillment step (pickup vs delivery, with ZIP check) ─── */
function FulfillmentStep({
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
      <div className="grid grid-cols-2 gap-2.5">
        {showPickup && (
          <button type="button" onClick={() => onChange({ method: "pickup" })}
            className={"flex flex-col gap-1 rounded-xl border p-3.5 text-left transition-all " +
              (method === "pickup"
                ? "border-foreground bg-foreground text-background"
                : "border-border-subtle bg-background hover:border-foreground/40")}>
            <span className="flex items-center gap-2 text-[13px] font-semibold">
              <Store className="h-4 w-4" /> In-store pickup
              {method === "pickup" && <Check className="ml-auto h-3.5 w-3.5" strokeWidth={2.5} />}
            </span>
            <span className={"text-[11px] " + (method === "pickup" ? "text-background/75" : "text-foreground/70")}>
              Free · usually ready in 24 hours
            </span>
          </button>
        )}
        {showDelivery && (
          <button type="button" onClick={() => onChange({ method: "delivery", zip })}
            className={"flex flex-col gap-1 rounded-xl border p-3.5 text-left transition-all " +
              (method === "delivery"
                ? "border-foreground bg-foreground text-background"
                : "border-border-subtle bg-background hover:border-foreground/40")}>
            <span className="flex items-center gap-2 text-[13px] font-semibold">
              <Truck className="h-4 w-4" /> Local delivery
              {method === "delivery" && <Check className="ml-auto h-3.5 w-3.5" strokeWidth={2.5} />}
            </span>
            <span className={"text-[11px] " + (method === "delivery" ? "text-background/75" : "text-foreground/70")}>
              Within 75 driving miles · address-based rate
            </span>
          </button>
        )}
      </div>
      {method === "delivery" && (
        <div className="rounded-xl border border-border-subtle bg-cream/20 p-3">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/70">
            <MapPin className="h-3 w-3" /> Delivery ZIP
          </label>
          <input
            inputMode="numeric"
            autoComplete="postal-code"
            aria-describedby="delivery-zip-status"
            placeholder="33602"
            value={zip}
            onChange={(e) => onChange({ method: "delivery", zip: e.target.value.replace(/\D/g, "").slice(0, 5) })}
            className="mt-1.5 h-10 w-full rounded-md border border-border-subtle bg-background px-3 text-[14px] tabular-nums focus:border-sage focus:outline-none" />
          {zip.length === 5 && (
            <p id="delivery-zip-status" aria-live="polite" className={"mt-1.5 text-[11.5px] " + (eligible ? "text-sage" : "text-destructive")}>
              {eligible ? `ZIP ${zip} entered — enter your full address at checkout to confirm delivery within 75 driving miles and the exact fee.` : "Enter a valid 5-digit ZIP."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Review summary ─── */
function ReviewStep({
  n, rule, selection, active,
}: {
  n: number; rule: BouquetRule; selection: SteppedSelection; active: boolean;
}) {
  const extras = steppedExtras(rule, selection);
  const meta = steppedSelectionToCartMeta(rule, selection);
  return (
    <Step n={n} title="Review your bouquet"
      subtitle={active ? "Everything looks good? Add it to your cart." : "Finish the steps above to review"}
      icon={<ClipboardCheck className="h-4 w-4" />} done={false} active={active}>
      <ul className="divide-y divide-border-subtle overflow-hidden rounded-xl bg-cream/30 ring-1 ring-border-subtle">
        {meta.map((m) => (
          <li key={m.key} className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-[12.5px]">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{m.label}</p>
              <p className="mt-0.5 text-foreground/65">{m.value}</p>
            </div>
          </li>
        ))}
      </ul>
      {extras.total > 0 && (
        <div className="mt-3 flex items-center justify-between rounded-xl border border-sage/20 bg-sage-soft/30 px-3.5 py-2.5 text-[12.5px]">
          <span className="font-semibold text-foreground">Add-ons total</span>
          <span className="font-bold tabular-nums text-sage">+${extras.total.toFixed(2)}</span>
        </div>
      )}
    </Step>
  );
}

/** Standard mylar pool: only 17" or 18" foil balloons (no clear, high school, or number balloons). */
function isStandardMylarName(name?: string | null): boolean {
  const s = String(name ?? "");
  if (/\b(clear|bubble|high\s*school|number)\b/i.test(s)) return false;
  const m = /(\d{1,3})\s*(?:''|["\u201d\u2033]|['\u2032]|\s?in\b|\s?inch\b|\s?inches\b)/i.exec(s);
  if (!m) return false;
  const inches = Number(m[1]);
  return inches === 17 || inches === 18;
}
