import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, Minus, X, Sparkles, ShoppingBasket, Scale, Wand2, CircleDot, Ribbon, Mail, ClipboardCheck, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import SlotPickerModal from "./SlotPickerModal";
import {
  RIBBON_OPTIONS,
  CARD_DESIGNS,
  CARD_MESSAGE_MAX,
  CARD_PRICE,
  DEFAULT_RIBBON,
  findRibbon,
  findCardDesign,
} from "@/lib/bouquet-addons";

/**
 * Per-bouquet rule-driven stepped builder.
 *
 * Steps (gated, in order):
 *   1. Topper          (rule.topper_count picks, foil products)
 *   2. Latex           (rule.latex_count picks, max rule.max_latex_colors color families)
 *   3. Weight          (rule.weight_count pick)
 *   4. Bag             (mandatory, count + price from rule, not removable)
 *   5. Treatment       (yes/no)
 */

export type SteppedSelection = {
  topper: SlotItem[];
  latex: SlotItem[];
  weight: SlotItem[];
  bag: SlotItem | null;       // resolved automatically from rule.bag_woo_product_id (if set)
  treatment: boolean | null;  // null = not chosen yet
  /** Required — defaults to the first ribbon (coordinating). */
  ribbon_id: string | null;
  /** Optional add-on. null means no card. */
  card: { design_id: string; message: string } | null;
};

export const emptySteppedSelection: SteppedSelection = {
  topper: [], latex: [], weight: [], bag: null, treatment: null,
  ribbon_id: DEFAULT_RIBBON.id, card: null,
};

type Props = {
  rule: BouquetRule;
  selection: SteppedSelection;
  onChange: (s: SteppedSelection) => void;
};

type ItemKind = "topper" | "latex" | "weight";

// Default builder category slugs (used when a bouquet doesn't curate explicit woo_ids).
const BUILDER_CATEGORY_SLUGS: Record<ItemKind, string[]> = {
  topper: ["standard-bouquet-toppers", "super-shape-bouquet-toppers"],
  latex: ["latex-balloons-builder"],
  weight: ["balloon-weights", "balloon-weights-bouquet"],
};

async function fetchProducts(opts: { kind: ItemKind; curatedIds?: number[] }): Promise<SlotItem[]> {
  // Curated list takes precedence — fetches by woo_id regardless of catalog
  // visibility so admin-hidden builder products still show up here.
  if (opts.curatedIds && opts.curatedIds.length > 0) {
    const { data } = await supabase
      .from("products")
      .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family")
      .in("woo_id", opts.curatedIds);
    const byId = new Map((data ?? []).map((p: any) => [Number(p.woo_id), p]));
    return opts.curatedIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map(toSlotItem);
  }

  // Fallback: pull from the dedicated builder categories. These categories hold
  // products that may be hidden from storefront catalog, so we don't filter by
  // catalog_visibility here.
  const slugs = BUILDER_CATEGORY_SLUGS[opts.kind];
  let q = supabase
    .from("products")
    .select("id, woo_id, name, main_image_url, price, sku, balloon_type, color_family")
    .eq("status", "publish")
    .overlaps("category_slugs", slugs)
    .order("name", { ascending: true })
    .limit(300);
  const { data } = await q;
  return (data ?? []).map(toSlotItem);
}

function toSlotItem(p: any): SlotItem {
  return {
    id: String(p.id),
    woo_id: Number(p.woo_id),
    name: String(p.name ?? ""),
    image: p.main_image_url ?? null,
    price: p.price != null ? Number(p.price) : null,
    sku: p.sku ?? null,
    ...({ color_family: Array.isArray(p.color_family) ? p.color_family : [] } as object),
  } as SlotItem;
}

export default function SteppedBouquetBuilder({ rule, selection, onChange }: Props) {
  const [items, setItems] = useState<Record<ItemKind, SlotItem[]>>({ topper: [], latex: [], weight: [] });
  const [loading, setLoading] = useState(true);
  const [picker, setPicker] = useState<ItemKind | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [t, l, w] = await Promise.all([
        fetchProducts({ kind: "topper", curatedIds: rule.topper_woo_ids }),
        fetchProducts({ kind: "latex", curatedIds: rule.latex_woo_ids }),
        fetchProducts({ kind: "weight", curatedIds: rule.weight_woo_ids }),
      ]);
      setItems({ topper: t, latex: l, weight: w });
      setLoading(false);
    })();
  }, [rule.topper_woo_ids, rule.latex_woo_ids, rule.weight_woo_ids]);

  const set = (patch: Partial<SteppedSelection>) => onChange({ ...selection, ...patch });

  // Group latex picks by balloon id (distinct balloon styles)
  const latexGroups = useMemo(() => {
    const map = new Map<string, { item: SlotItem; count: number }>();
    for (const it of selection.latex) {
      const g = map.get(it.id);
      if (g) g.count += 1;
      else map.set(it.id, { item: it, count: 1 });
    }
    return [...map.values()];
  }, [selection.latex]);
  const distinctLatexCount = latexGroups.length;

  const stepDone = {
    topper: selection.topper.length >= rule.topper_count,
    latex: selection.latex.length >= rule.latex_count,
    weight: selection.weight.length >= rule.weight_count,
    treatment: selection.treatment !== null,
  };

  const addPick = (kind: ItemKind, item: SlotItem) => {
    const max = kind === "topper" ? rule.topper_count : kind === "latex" ? rule.latex_count : rule.weight_count;
    const current = selection[kind];
    if (kind === "latex") {
      // Enforce max distinct balloon styles
      const isNewStyle = !current.some((c) => c.id === item.id);
      if (isNewStyle && distinctLatexCount >= rule.max_latex_colors) return;
      if (current.length >= max) return;
      set({ latex: [...current, item] } as any);
      // Always close after a pick — user adjusts qty inline.
      setPicker(null);
      return;
    }
    const next = [...current, item].slice(0, max);
    set({ [kind]: next } as any);
    if (next.length >= max) setPicker(null);
  };

  // Inline quantity adjustment for latex groups
  const setLatexQty = (item: SlotItem, qty: number) => {
    const others = selection.latex.filter((p) => p.id !== item.id);
    const remainingCap = rule.latex_count - others.length;
    const clamped = Math.max(0, Math.min(qty, remainingCap));
    const repeated = Array.from({ length: clamped }, () => item);
    set({ latex: [...others, ...repeated] } as any);
  };

  // Pool readiness — a step can't proceed if the curated pool is smaller than required.
  const poolReady = {
    topper: items.topper.length >= rule.topper_count,
    latex: items.latex.length >= rule.latex_count,
    weight: items.weight.length >= rule.weight_count,
  };
  const poolWarning = !loading && (!poolReady.topper || !poolReady.latex || !poolReady.weight);

  const removePick = (kind: ItemKind, index: number) => {
    const next = [...selection[kind]];
    next.splice(index, 1);
    set({ [kind]: next } as any);
  };

  return (
    <div className="space-y-3">
      {loading && (
        <div className="space-y-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border-subtle/70 bg-background"
            >
              <div className="flex items-center gap-3.5 px-4 py-4">
                <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-foreground/5" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-44 animate-pulse rounded bg-foreground/5" />
                  <div className="h-2.5 w-32 animate-pulse rounded bg-foreground/5" />
                </div>
                <div className="h-4 w-4 animate-pulse rounded-full bg-foreground/5" />
              </div>
            </div>
          ))}
          <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-foreground/45">
            <Loader2 className="h-3 w-3 animate-spin" /> Loading your balloon options…
          </p>
        </div>
      )}

      {poolWarning && (
        <div className="rounded-2xl border border-amber-300/60 bg-amber-50/80 p-3.5 text-[12px] text-amber-900 shadow-[0_1px_0_hsl(var(--foreground)/0.04)]">
          This bouquet isn't fully configured yet — not enough builder products are available.
          {!poolReady.topper && ` Toppers: ${items.topper.length}/${rule.topper_count}.`}
          {!poolReady.latex && ` Latex: ${items.latex.length}/${rule.latex_count}.`}
          {!poolReady.weight && ` Weights: ${items.weight.length}/${rule.weight_count}.`}
        </div>
      )}

      {/* STEP 1 — Topper */}
      <Step
        n={1}
        title="Pick your topper"
        subtitle={`${selection.topper.length}/${rule.topper_count} · The star of your bouquet`}
        icon={<Sparkles className="h-4 w-4" />}
        done={stepDone.topper}
        active
      >
        <PickGrid
          picks={selection.topper}
          max={rule.topper_count}
          onAdd={() => setPicker("topper")}
          onRemove={(i) => removePick("topper", i)}
          placeholder="Choose topper"
        />
      </Step>

      {/* STEP 2 — Latex */}
      <Step
        n={2}
        title="Pick your latex balloons"
        subtitle={`${selection.latex.length}/${rule.latex_count} balloons · up to ${rule.max_latex_colors} different styles`}
        icon={<CircleDot className="h-4 w-4" />}
        done={stepDone.latex}
        active={stepDone.topper}
      >
        <LatexPicker
          groups={latexGroups}
          totalSelected={selection.latex.length}
          totalMax={rule.latex_count}
          maxStyles={rule.max_latex_colors}
          onAdd={() => setPicker("latex")}
          onSetQty={setLatexQty}
        />
      </Step>

      {/* STEP 3 — Weight */}
      <Step
        n={3}
        title="Pick your balloon weight"
        subtitle={`${selection.weight.length}/${rule.weight_count} · Anchors your bouquet`}
        icon={<Scale className="h-4 w-4" />}
        done={stepDone.weight}
        active={stepDone.latex}
      >
        <PickGrid
          picks={selection.weight}
          max={rule.weight_count}
          onAdd={() => setPicker("weight")}
          onRemove={(i) => removePick("weight", i)}
          placeholder="Choose weight"
        />
      </Step>

      {/* STEP 4 — Bag (mandatory) */}
      <Step
        n={4}
        title="Transport bag — included"
        subtitle={`${rule.bag_count} bag${rule.bag_count === 1 ? "" : "s"} · +$${(rule.bag_unit_price * rule.bag_count).toFixed(2)} · Required`}
        icon={<ShoppingBasket className="h-4 w-4" />}
        done
        active={stepDone.weight}
      >
        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-sage/25 bg-sage-soft/40 px-4 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-sage ring-1 ring-sage/25 shadow-[0_2px_8px_-2px_hsl(var(--sage)/0.3)]">
              <ShoppingBasket className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </div>
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">Special feature</p>
              <p className="mt-1 font-display text-[15px] font-medium tracking-[-0.01em] text-foreground">
                Transport bag × {rule.bag_count}
              </p>
              <p className="mt-0.5 text-[11px] text-foreground/55">Keeps your bouquet photo-ready in transit.</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-sage/30 bg-background px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-sage shadow-sm">
            Complimentary
          </span>
        </div>
      </Step>

      {/* STEP 5 — Treatment */}
      <Step
        n={5}
        title="Hi-Float treatment"
        subtitle={
          rule.treatment_enabled
            ? `Untreated: 6–8 hrs · Treated: up to 3 days${rule.treatment_per_balloon_price ? ` · +$${rule.treatment_per_balloon_price.toFixed(2)} per latex balloon` : ""} · Latex only`
            : "Not available for this bouquet"
        }
        icon={<Wand2 className="h-4 w-4" />}
        done={stepDone.treatment}
        active={stepDone.weight}
      >
        {rule.treatment_enabled ? (
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { key: false, label: "Untreated", sub: "Floats 6–8 hours", badge: "Standard" },
              { key: true, label: "Hi-Float", sub: "Floats up to 3 days", badge: "Recommended" },
            ].map((opt) => {
              const selected = selection.treatment === opt.key;
              const surcharge = opt.key && rule.treatment_per_balloon_price
                ? rule.treatment_per_balloon_price * selection.latex.length
                : 0;
              return (
                <button
                  key={String(opt.key)}
                  type="button"
                  onClick={() => set({ treatment: opt.key })}
                  className={
                    "group relative rounded-xl border p-3.5 text-left transition-all " +
                    (selected
                      ? "border-foreground bg-foreground text-background shadow-[0_4px_14px_hsl(var(--foreground)/0.18)]"
                      : "border-border-subtle bg-background hover:border-foreground/40 hover:shadow-sm")
                  }
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold tracking-[-0.005em]">{opt.label}</p>
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                    )}
                  </div>
                  <p className={"mt-1 text-[11px] " + (selected ? "text-background/75" : "text-foreground/55")}>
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
        ) : (
          <p className="text-[12px] text-foreground/55">Skip — included as standard.</p>
        )}
      </Step>

      {/* STEP 6 — Ribbon */}
      <RibbonStep
        n={6}
        ribbonId={selection.ribbon_id}
        onChange={(id) => set({ ribbon_id: id })}
        active={stepDone.treatment}
      />

      {/* STEP 7 — Greeting card */}
      <CardStep
        n={7}
        card={selection.card}
        onChange={(c) => set({ card: c })}
        active={stepDone.treatment && !!selection.ribbon_id}
      />

      {/* STEP 8 — Review */}
      <ReviewStep
        n={8}
        rule={rule}
        selection={selection}
        active={
          stepDone.topper && stepDone.latex && stepDone.weight && stepDone.treatment
          && !!selection.ribbon_id
        }
      />

      <SlotPickerModal
        open={!!picker}
        title={
          picker === "topper" ? "Choose a topper"
            : picker === "latex" ? "Choose a latex balloon"
              : picker === "weight" ? "Choose a balloon weight" : ""
        }
        subtitle={
          picker === "latex"
            ? `${rule.latex_count - selection.latex.length} balloon${rule.latex_count - selection.latex.length === 1 ? "" : "s"} left · up to ${rule.max_latex_colors} different styles`
            : picker === "topper"
              ? "Pick the centerpiece of your bouquet."
              : picker === "weight"
                ? "Anchors your bouquet so it floats beautifully."
                : undefined
        }
        colorFilter={picker === "latex"}
        items={picker ? items[picker] : []}
        selectedId={null}
        onClose={() => setPicker(null)}
        onPick={(item) => picker && addPick(picker, item)}
      />
    </div>
  );
}

/* --- helpers --- */

function Step({
  n, title, subtitle, icon, done, active, children,
}: {
  n: number; title: string; subtitle: string; icon: React.ReactNode;
  done?: boolean; active?: boolean; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const muted = !active && !done;
  return (
    <div
      className={
        "overflow-hidden rounded-2xl border bg-background transition-all " +
        (done
          ? "border-sage/35 shadow-[0_2px_12px_-6px_hsl(var(--sage)/0.25)]"
          : muted
            ? "border-border-subtle/70 opacity-60"
            : "border-sage/30 shadow-[0_4px_18px_-8px_hsl(var(--sage)/0.28)] ring-1 ring-sage/10")
      }
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          "flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-cream/30 " +
          (open && !muted ? "border-b border-border-subtle/50" : "")
        }
      >
        <div
          className={
            "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold tabular-nums transition-all " +
            (done
              ? "bg-sage text-sage-foreground shadow-[0_3px_10px_-2px_hsl(var(--sage)/0.5)]"
              : muted
                ? "border-2 border-border-subtle bg-background text-foreground/40"
                : "bg-sage text-sage-foreground shadow-[0_3px_10px_-2px_hsl(var(--sage)/0.5)] ring-2 ring-sage/15 ring-offset-2 ring-offset-background")
          }
        >
          {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : n}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-2 font-display text-[16px] font-medium leading-tight tracking-[-0.015em] text-foreground">
            <span className={done || !muted ? "text-sage" : "text-foreground/40"}>{icon}</span>
            {title}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-foreground/55">{subtitle}</p>
        </div>
        <ChevronDown
          className={"h-4 w-4 shrink-0 transition-transform duration-200 " + (open ? "rotate-180 text-sage" : "text-foreground/35")}
        />
      </button>
      {open && (
        <div className="bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--cream)/0.2))] p-4 sm:p-5">
          {children}
        </div>
      )}
    </div>
  );
}

function PickGrid({
  picks, max, onAdd, onRemove, placeholder,
}: {
  picks: SlotItem[]; max: number; onAdd: () => void; onRemove: (i: number) => void; placeholder: string;
}) {
  // Single-pick (most common for topper / weight): render as a premium row
  if (max === 1) {
    const item = picks[0];
    if (!item) {
      return (
        <button
          type="button"
          onClick={onAdd}
          aria-label={`${placeholder}. Tap to choose.`}
          className="focus-ring group relative flex aspect-square w-full max-w-[180px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-sage/35 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.35),hsl(var(--background)))] p-4 transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out motion-safe:hover:-translate-y-0.5 hover:border-sage hover:bg-sage-soft/30 hover:shadow-[0_14px_32px_-14px_hsl(var(--sage)/0.35)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-banner text-sage ring-1 ring-sage/20 shadow-[0_2px_8px_-2px_hsl(var(--sage)/0.25)] transition-transform duration-300 motion-safe:group-hover:scale-110">
            <Plus className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-sage transition-colors">
            {placeholder}
          </span>
        </button>
      );
    }
    return (
      <div className="group relative aspect-square w-full max-w-[180px] overflow-hidden rounded-2xl border border-foreground/15 bg-background shadow-[0_6px_22px_-12px_hsl(var(--foreground)/0.28)] transition-[box-shadow,border-color,transform] duration-300 ease-out motion-safe:animate-fade-in hover:border-foreground/35 hover:shadow-[0_12px_32px_-12px_hsl(var(--foreground)/0.34)] motion-safe:hover:-translate-y-0.5">
        {item.image ? (
          <img
            src={item.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3 transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground/40">No image</div>
        )}
        {/* Hover overlay with Change/Remove */}
        <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-[linear-gradient(180deg,transparent_55%,hsl(var(--foreground)/0.55))] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
          <div className="pointer-events-auto mb-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onAdd}
              className="focus-ring rounded-full bg-background/95 px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-md transition-colors hover:bg-background"
            >
              Change
            </button>
            <button
              type="button"
              aria-label="Remove"
              onClick={() => onRemove(0)}
              className="focus-ring flex h-7 w-7 items-center justify-center rounded-full bg-background/95 text-foreground shadow-md transition-colors hover:bg-foreground hover:text-background"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Multi-pick fallback (kept for any future slots with max > 1 that aren't latex)
  const slots = Array.from({ length: max });
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
      {slots.map((_, i) => {
        const item = picks[i];
        if (!item) {
          return (
            <button
              key={i}
              type="button"
              onClick={onAdd}
              className="group flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-sage/30 bg-sage-soft/20 p-2 text-center transition-all hover:-translate-y-0.5 hover:border-sage hover:bg-sage-soft/40 hover:shadow-[0_4px_14px_-6px_hsl(var(--sage)/0.28)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-banner text-sage ring-1 ring-sage/20">
                <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-sage">{placeholder}</span>
            </button>
          );
        }
        return (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-xl border border-foreground/25 bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--cream)/0.4))] shadow-[0_2px_10px_-4px_hsl(var(--foreground)/0.18)]">
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain p-2.5"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[10px] text-foreground/40">No image</div>
            )}
            <button type="button" aria-label="Remove" onClick={() => onRemove(i)} className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Latex picker: chosen styles with inline qty steppers ─── */
function LatexPicker({
  groups, totalSelected, totalMax, maxStyles, onAdd, onSetQty,
}: {
  groups: { item: SlotItem; count: number }[];
  totalSelected: number;
  totalMax: number;
  maxStyles: number;
  onAdd: () => void;
  onSetQty: (item: SlotItem, qty: number) => void;
}) {
  const remaining = totalMax - totalSelected;
  const canAddStyle = groups.length < maxStyles && remaining > 0;

  return (
    <div className="space-y-3">
      {groups.length === 0 ? (
        <button
          type="button"
          onClick={onAdd}
          aria-label="Pick a balloon style"
          className="focus-ring group relative flex aspect-square w-full max-w-[180px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-sage/35 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.35),hsl(var(--background)))] p-4 transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out motion-safe:hover:-translate-y-0.5 hover:border-sage hover:bg-sage-soft/30 hover:shadow-[0_14px_32px_-14px_hsl(var(--sage)/0.35)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream-banner text-sage ring-1 ring-sage/20 shadow-[0_2px_8px_-2px_hsl(var(--sage)/0.25)] transition-transform duration-300 motion-safe:group-hover:scale-110">
            <Plus className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-sage transition-colors">
            Pick a balloon
          </span>
        </button>
      ) : (
        <ul className="space-y-2.5">
          {groups.map(({ item, count }, idx) => (
            <li
              key={item.id}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-foreground/15 bg-background p-2.5 shadow-[0_4px_14px_-10px_hsl(var(--foreground)/0.28)] transition-[box-shadow,border-color] duration-300 ease-out motion-safe:animate-fade-in hover:border-foreground/35 hover:shadow-[0_8px_22px_-10px_hsl(var(--foreground)/0.34)]"
            >
              {/* Large image — fully visible */}
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream/30 ring-1 ring-border-subtle/70">
                {item.image ? (
                  <img
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground/40">No image</div>
                )}
              </div>

              {/* Name + stepper */}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 text-[12.5px] font-semibold leading-snug tracking-[-0.005em]" title={item.name}>
                    {item.name}
                  </p>
                  <button
                    type="button"
                    aria-label="Remove balloon"
                    onClick={() => onSetQty(item, 0)}
                    className="focus-ring shrink-0 rounded-full p-1 text-foreground/45 transition-colors hover:bg-foreground/5 hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-foreground/45">
                    Quantity
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease"
                      onClick={() => onSetQty(item, count - 1)}
                      className="focus-ring flex h-8 w-8 items-center justify-center rounded-full bg-background text-foreground/75 ring-1 ring-border-subtle transition-[transform,background-color,color,box-shadow] duration-200 motion-safe:hover:scale-105 motion-safe:active:scale-95 hover:bg-foreground hover:text-background hover:ring-foreground"
                    >
                      <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                    <span
                      key={count}
                      className="min-w-[1.5rem] text-center text-[15px] font-bold tabular-nums motion-safe:animate-scale-in"
                    >
                      {count}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase"
                      onClick={() => onSetQty(item, count + 1)}
                      disabled={remaining <= 0}
                      className="focus-ring flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background ring-1 ring-foreground transition-[transform,background-color,color,box-shadow] duration-200 motion-safe:hover:scale-105 motion-safe:active:scale-95 disabled:cursor-not-allowed disabled:bg-foreground/15 disabled:text-foreground/35 disabled:ring-foreground/15 motion-safe:disabled:hover:scale-100"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}

          {/* Add another style row */}
          {canAddStyle && (
            <li>
              <button
                type="button"
                onClick={onAdd}
                aria-label="Add another balloon style"
                className="focus-ring group flex w-full items-center gap-3.5 rounded-2xl border-2 border-dashed border-sage/35 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.3),hsl(var(--background)))] p-2.5 text-left transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out hover:border-sage hover:bg-sage-soft/30 hover:shadow-[0_8px_22px_-12px_hsl(var(--sage)/0.3)]"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-cream-banner text-sage ring-1 ring-sage/20 shadow-[0_2px_8px_-2px_hsl(var(--sage)/0.2)]">
                  <Plus className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <div className="leading-tight">
                  <p className="font-display text-[14px] font-medium tracking-[-0.005em] text-foreground">Add another style</p>
                  <p className="mt-0.5 text-[11px] text-foreground/55">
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
            <span className="text-foreground/45">/{maxStyles}</span> styles
          </p>
          {!canAddStyle && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/55">
              {groups.length >= maxStyles ? "Style limit reached" : "Bouquet full"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* tiny color->css helper for the palette chips (kept loose; falls back gracefully) */
function colorSwatch(family: string): string {
  const k = family.toLowerCase();
  const map: Record<string, string> = {
    red: "#dc2626", pink: "#ec4899", orange: "#f97316", yellow: "#facc15",
    green: "#16a34a", teal: "#14b8a6", blue: "#2563eb", navy: "#1e3a8a",
    purple: "#7c3aed", lavender: "#a78bfa", white: "#f8fafc", ivory: "#fef9c3",
    cream: "#fef3c7", black: "#0f172a", gray: "#9ca3af", silver: "#cbd5e1",
    gold: "#d4af37", rose: "#f472b6", coral: "#fb7185", mint: "#86efac",
    brown: "#92400e", chrome: "#94a3b8",
  };
  return map[k] ?? "hsl(var(--muted))";
}

/** Validate that all required steps are complete. */
export function isSteppedSelectionComplete(rule: BouquetRule, sel: SteppedSelection) {
  return (
    sel.topper.length >= rule.topper_count &&
    sel.latex.length >= rule.latex_count &&
    sel.weight.length >= rule.weight_count &&
    (rule.treatment_enabled ? sel.treatment !== null : true) &&
    !!sel.ribbon_id
  );
}

/** Convert selection to cart customization metadata. */
export function steppedSelectionToCartMeta(rule: BouquetRule, sel: SteppedSelection) {
  const meta: Array<{ key: string; label: string; value: string }> = [];
  if (sel.topper.length) meta.push({ key: "topper", label: "Topper", value: sel.topper.map((i) => i.name).join(", ") });
  if (sel.latex.length) meta.push({ key: "latex", label: "Latex balloons", value: sel.latex.map((i) => i.name).join(", ") });
  if (sel.weight.length) meta.push({ key: "weight", label: "Weight", value: sel.weight.map((i) => i.name).join(", ") });
  meta.push({ key: "bag", label: `Transport bag × ${rule.bag_count}`, value: `+$${(rule.bag_unit_price * rule.bag_count).toFixed(2)} (required)` });
  if (rule.treatment_enabled) {
    meta.push({ key: "treatment", label: "Treatment", value: sel.treatment ? "Hi-Float (up to 3 days)" : "None (6–8 hours)" });
  }
  const ribbon = findRibbon(sel.ribbon_id);
  if (ribbon) meta.push({ key: "ribbon", label: "Ribbon", value: ribbon.label });
  if (sel.card) {
    const design = findCardDesign(sel.card.design_id);
    meta.push({
      key: "card",
      label: `Greeting card${CARD_PRICE ? ` (+$${CARD_PRICE.toFixed(2)})` : ""}`,
      value: `${design?.label ?? "Card"}${sel.card.message ? ` — "${sel.card.message}"` : ""}`,
    });
  }
  return meta;
}

/** Compute extras price from selection. */
export function steppedExtras(rule: BouquetRule, sel: SteppedSelection) {
  const bagTotal = rule.bag_unit_price * rule.bag_count;
  // Only latex balloons can be Hi-Float treated.
  const treatableBalloons = sel.latex.length;
  const treatmentTotal = sel.treatment && rule.treatment_enabled
    ? rule.treatment_flat_price + rule.treatment_per_balloon_price * treatableBalloons
    : 0;
  const ribbon = findRibbon(sel.ribbon_id);
  const ribbonTotal = ribbon?.price ?? 0;
  const cardTotal = sel.card ? CARD_PRICE : 0;
  return {
    bagTotal,
    treatmentTotal,
    ribbonTotal,
    cardTotal,
    total: bagTotal + treatmentTotal + ribbonTotal + cardTotal,
  };
}

/* ─── Step 6: Ribbon ─── */
function RibbonStep({
  n,
  ribbonId,
  onChange,
  active,
}: {
  n: number;
  ribbonId: string | null;
  onChange: (id: string) => void;
  active: boolean;
}) {
  const current = findRibbon(ribbonId);
  return (
    <Step
      n={n}
      title="Ribbon color"
      subtitle={current ? `${current.label}${current.price ? ` · +$${current.price.toFixed(2)}` : " · Included"}` : "Pick a ribbon to finish your bouquet"}
      icon={<Ribbon className="h-4 w-4" />}
      done={!!ribbonId}
      active={active}
    >
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {RIBBON_OPTIONS.map((r) => {
          const selected = r.id === ribbonId;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onChange(r.id)}
              aria-label={r.label}
              title={r.label}
              className={
                "group flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-all " +
                (selected
                  ? "border-foreground bg-foreground/[0.03] shadow-[0_4px_14px_-8px_hsl(var(--foreground)/0.3)]"
                  : "border-border-subtle hover:border-foreground/40")
              }
            >
              <span
                className={
                  "relative flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-foreground/15 transition-transform " +
                  (selected ? "scale-105" : "")
                }
                style={{ backgroundColor: r.hex }}
              >
                {selected && (
                  <Check
                    className={
                      "h-4 w-4 " +
                      (["#f8fafc", "#cbd5e1", "#d4af37", "#e0a899"].includes(r.hex)
                        ? "text-foreground"
                        : "text-white")
                    }
                    strokeWidth={3}
                  />
                )}
              </span>
              <span className="line-clamp-1 text-[10px] font-medium text-foreground/70">
                {r.label.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>
    </Step>
  );
}

/* ─── Step 7: Greeting card (optional) ─── */
function CardStep({
  n,
  card,
  onChange,
  active,
}: {
  n: number;
  card: SteppedSelection["card"];
  onChange: (c: SteppedSelection["card"]) => void;
  active: boolean;
}) {
  const design = card ? findCardDesign(card.design_id) : null;
  const subtitle = card
    ? `${design?.label ?? "Card"} · +$${CARD_PRICE.toFixed(2)}`
    : `Optional · +$${CARD_PRICE.toFixed(2)}`;
  return (
    <Step
      n={n}
      title="Add a greeting card"
      subtitle={subtitle}
      icon={<Mail className="h-4 w-4" />}
      done
      active={active}
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onChange(null)}
            className={
              "flex items-center justify-center gap-2 rounded-xl border p-3 text-[12.5px] font-semibold transition-all " +
              (!card
                ? "border-foreground bg-foreground text-background shadow-[0_4px_14px_-6px_hsl(var(--foreground)/0.3)]"
                : "border-border-subtle text-foreground/70 hover:border-foreground/40")
            }
          >
            No card
          </button>
          {CARD_DESIGNS.map((d) => {
            const selected = card?.design_id === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onChange({ design_id: d.id, message: card?.message ?? "" })}
                className={
                  "flex items-center justify-center gap-2 rounded-xl border p-3 text-[12.5px] font-semibold transition-all " +
                  (selected
                    ? "border-foreground bg-foreground text-background shadow-[0_4px_14px_-6px_hsl(var(--foreground)/0.3)]"
                    : "border-border-subtle text-foreground/75 hover:border-foreground/40 hover:bg-cream/30")
                }
              >
                <span aria-hidden>{d.hint}</span>
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>
        {card && (
          <div className="space-y-1.5">
            <label
              htmlFor="card-message"
              className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/55"
            >
              <span>Your message</span>
              <span className="font-mono tabular-nums">
                {card.message.length}/{CARD_MESSAGE_MAX}
              </span>
            </label>
            <textarea
              id="card-message"
              value={card.message}
              maxLength={CARD_MESSAGE_MAX}
              onChange={(e) =>
                onChange({ design_id: card.design_id, message: e.target.value })
              }
              placeholder="Write a short note (optional)…"
              rows={3}
              className="w-full resize-none rounded-xl border border-border-subtle bg-background p-3 text-[13px] leading-relaxed transition-colors focus:border-foreground/60 focus:outline-none focus:ring-2 focus:ring-foreground/10"
            />
          </div>
        )}
      </div>
    </Step>
  );
}

/* ─── Step 8: Review summary ─── */
function ReviewStep({
  n,
  rule,
  selection,
  active,
}: {
  n: number;
  rule: BouquetRule;
  selection: SteppedSelection;
  active: boolean;
}) {
  const extras = steppedExtras(rule, selection);
  const meta = steppedSelectionToCartMeta(rule, selection);
  return (
    <Step
      n={n}
      title="Review your bouquet"
      subtitle={active ? "Everything looks good? Add it to your cart." : "Finish the steps above to review"}
      icon={<ClipboardCheck className="h-4 w-4" />}
      done={false}
      active={active}
    >
      <ul className="divide-y divide-border-subtle overflow-hidden rounded-xl bg-cream/30 ring-1 ring-border-subtle">
        {meta.map((m) => (
          <li
            key={m.key}
            className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-[12.5px]"
          >
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{m.label}</p>
              <p className="mt-0.5 line-clamp-2 text-foreground/65">{m.value}</p>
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