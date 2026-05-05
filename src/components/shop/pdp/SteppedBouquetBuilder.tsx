import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, Minus, X, Sparkles, ShoppingBasket, Scale, Wand2, CircleDot } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import SlotPickerModal from "./SlotPickerModal";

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
};

export const emptySteppedSelection: SteppedSelection = {
  topper: [], latex: [], weight: [], bag: null, treatment: null,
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
        <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-cream/40 p-4 text-[12.5px] text-foreground/60">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading balloons…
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
        <div className="flex items-center justify-between gap-3 rounded-xl border border-sage/30 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.4),transparent_70%)] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-background text-sage shadow-[0_1px_2px_hsl(var(--foreground)/0.08)] ring-1 ring-sage/20">
              <ShoppingBasket className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-[13px] font-semibold tracking-[-0.005em]">Transport bag × {rule.bag_count}</p>
              <p className="mt-0.5 text-[11px] text-foreground/60">Keeps your bouquet photo-ready in transit.</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[12.5px] font-semibold tabular-nums">
              +${(rule.bag_unit_price * rule.bag_count).toFixed(2)}
            </span>
            <span className="rounded-full border border-sage/30 bg-background px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-sage">
              Included
            </span>
          </div>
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
        "overflow-hidden rounded-2xl border transition-all " +
        (done
          ? "border-sage/40 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.4),hsl(var(--background)))] shadow-[0_1px_0_hsl(var(--foreground)/0.04)]"
          : muted
            ? "border-border-subtle bg-cream/20 opacity-55"
            : "border-foreground/25 bg-background shadow-[0_2px_10px_-4px_hsl(var(--foreground)/0.12)]")
      }
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-foreground/[0.015]"
      >
        <div
          className={
            "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums transition-all " +
            (done
              ? "bg-sage text-sage-foreground shadow-[0_2px_8px_hsl(var(--sage)/0.35)]"
              : muted
                ? "bg-foreground/10 text-foreground/50"
                : "bg-foreground text-background shadow-[0_2px_8px_hsl(var(--foreground)/0.25)] ring-2 ring-foreground/10 ring-offset-2 ring-offset-background")
          }
        >
          {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : n}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-2 text-[13.5px] font-semibold tracking-[-0.01em]">
            <span className={done ? "text-sage" : "text-foreground/55"}>{icon}</span>
            {title}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-foreground/55">{subtitle}</p>
        </div>
        <ChevronDown
          className={"h-4 w-4 shrink-0 text-foreground/40 transition-transform duration-200 " + (open ? "rotate-180" : "")}
        />
      </button>
      {open && (
        <div className="border-t border-border-subtle/60 bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--cream)/0.25))] p-4 sm:p-5">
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
          className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border-2 border-dashed border-border-subtle bg-[linear-gradient(135deg,hsl(var(--cream)/0.45),hsl(var(--background)))] p-3.5 text-left text-foreground/60 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-foreground/50 hover:bg-background hover:text-foreground hover:shadow-[0_12px_28px_-12px_hsl(var(--foreground)/0.28)]"
        >
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-background ring-1 ring-border-subtle transition-all duration-300 group-hover:ring-foreground/30">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.04] text-foreground/55 ring-1 ring-border-subtle/70 transition-all duration-300 group-hover:bg-foreground group-hover:text-background group-hover:ring-foreground group-hover:scale-110">
              <Plus className="h-4 w-4" strokeWidth={2.25} />
            </span>
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/40 transition-colors group-hover:text-foreground/55">Tap to choose</p>
            <p className="mt-1 text-[15px] font-semibold tracking-[-0.01em] text-foreground/85">{placeholder}</p>
            <p className="mt-1 text-[11px] text-foreground/50">Browse curated options</p>
          </div>
          <ChevronDown className="h-4 w-4 -rotate-90 text-foreground/35 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-foreground/70" />
        </button>
      );
    }
    return (
      <div className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-foreground/15 bg-background p-3 shadow-[0_4px_18px_-10px_hsl(var(--foreground)/0.22)] transition-all duration-300 ease-out animate-fade-in hover:border-foreground/35 hover:shadow-[0_10px_28px_-10px_hsl(var(--foreground)/0.3)]">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-[linear-gradient(180deg,hsl(var(--sage)),hsl(var(--sage)/0.3))]" />
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[linear-gradient(135deg,hsl(var(--cream)/0.7),hsl(var(--background)))] ring-1 ring-border-subtle/70 transition-transform duration-500 group-hover:scale-[1.02]">
          {item.image ? (
            <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-110" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground/40">No image</div>
          )}
          <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-sage text-sage-foreground shadow-[0_3px_8px_hsl(var(--sage)/0.4)] ring-2 ring-background animate-scale-in">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-sage">Selected</p>
          <p className="mt-1 truncate text-[14.5px] font-semibold tracking-[-0.005em]">{item.name}</p>
          {item.price != null && item.price > 0 && (
            <p className="mt-0.5 text-[11.5px] font-medium tabular-nums text-foreground/65">+${item.price.toFixed(2)}</p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onAdd}
            className="rounded-full border border-border-subtle bg-background px-3.5 py-1.5 text-[11.5px] font-semibold text-foreground/75 transition-all duration-200 hover:border-foreground hover:bg-foreground hover:text-background"
          >
            Change
          </button>
          <button
            type="button"
            aria-label="Remove"
            onClick={() => onRemove(0)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/45 transition-all duration-200 hover:bg-foreground/5 hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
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
              className="group flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-subtle/80 bg-cream/30 p-2 text-center text-foreground/50 transition-all hover:-translate-y-0.5 hover:border-foreground/50 hover:bg-background hover:text-foreground hover:shadow-[0_4px_14px_-6px_hsl(var(--foreground)/0.18)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background ring-1 ring-border-subtle group-hover:bg-foreground group-hover:text-background group-hover:ring-foreground">
                <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em]">{placeholder}</span>
            </button>
          );
        }
        return (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-xl border border-foreground/25 bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--cream)/0.4))] shadow-[0_2px_10px_-4px_hsl(var(--foreground)/0.18)]">
            {item.image ? (
              <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2.5" />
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

/* ─── (legacy) duplicate body removed below ─── */
function _Unused_KeepTypes() { return null; }

/* ─── Latex picker: chosen styles with inline qty steppers ─── */
function _LatexPickerOLD_unused() { return null; }
/* The real LatexPicker is defined below; we intentionally wrap the previous
   inline implementation block to be replaced atomically. */
/* @ts-ignore */
function __noop_latex() {
  return null;
}
/* Keep for backwards-compatible exports below */

function LatexPickerImpl({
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
          className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border-2 border-dashed border-border-subtle bg-[linear-gradient(135deg,hsl(var(--cream)/0.45),hsl(var(--background)))] p-3.5 text-left text-foreground/60 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-foreground/50 hover:bg-background hover:text-foreground hover:shadow-[0_12px_28px_-12px_hsl(var(--foreground)/0.28)]"
        >
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-background ring-1 ring-border-subtle transition-all duration-300 group-hover:ring-foreground/30">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.04] text-foreground/55 ring-1 ring-border-subtle/70 transition-all duration-300 group-hover:bg-foreground group-hover:text-background group-hover:ring-foreground group-hover:scale-110">
              <Plus className="h-4 w-4" strokeWidth={2.25} />
            </span>
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/40 transition-colors group-hover:text-foreground/55">Tap to choose</p>
            <p className="mt-1 text-[15px] font-semibold tracking-[-0.01em] text-foreground/85">Pick a balloon style</p>
            <p className="mt-1 text-[11px] text-foreground/50">Add up to {maxStyles} styles · {totalMax} balloons total</p>
          </div>
          <ChevronDown className="h-4 w-4 -rotate-90 text-foreground/35 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-foreground/70" />
        </button>
      ) : (
        <ul className="space-y-2.5">
          {groups.map(({ item, count }, idx) => (
            <li
              key={item.id}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-foreground/15 bg-background p-3 shadow-[0_4px_18px_-10px_hsl(var(--foreground)/0.22)] transition-all duration-300 ease-out animate-fade-in hover:border-foreground/35 hover:shadow-[0_10px_28px_-10px_hsl(var(--foreground)/0.3)]"
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-[linear-gradient(180deg,hsl(var(--logo-pink)),hsl(var(--logo-blue)))]" />
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[linear-gradient(135deg,hsl(var(--cream)/0.7),hsl(var(--background)))] ring-1 ring-border-subtle/70 transition-transform duration-500 group-hover:scale-[1.02]">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-foreground/40">No image</div>
                )}
                <span className="absolute -top-1 -right-1 flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-foreground px-1.5 text-[11px] font-bold tabular-nums text-background shadow-md ring-2 ring-background">
                  ×{count}
                </span>
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[14px] font-semibold tracking-[-0.005em]">{item.name}</p>
                {item.price != null && item.price > 0 && (
                  <p className="mt-0.5 text-[11px] tabular-nums text-foreground/55">${item.price.toFixed(2)} ea</p>
                )}
                <p className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-foreground/45">
                  Tap − or + to adjust
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-border-subtle bg-cream/40 p-1 shadow-inner">
                <button
                  type="button"
                  aria-label="Decrease"
                  onClick={() => onSetQty(item, count - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-foreground/75 ring-1 ring-border-subtle transition-all duration-200 hover:scale-105 hover:bg-foreground hover:text-background hover:ring-foreground active:scale-95"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
                <span
                  key={count}
                  className="min-w-[1.75rem] text-center text-[15px] font-bold tabular-nums animate-scale-in"
                >
                  {count}
                </span>
                <button
                  type="button"
                  aria-label="Increase"
                  onClick={() => onSetQty(item, count + 1)}
                  disabled={remaining <= 0}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background ring-1 ring-foreground transition-all duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:bg-foreground/15 disabled:text-foreground/35 disabled:ring-foreground/15 disabled:hover:scale-100"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </li>
          ))}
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
          <button
            type="button"
            onClick={onAdd}
            disabled={!canAddStyle}
            className="inline-flex items-center gap-1.5 rounded-full border border-foreground bg-foreground px-3.5 py-1.5 text-[11.5px] font-semibold text-background transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] disabled:cursor-not-allowed disabled:border-foreground/15 disabled:bg-foreground/10 disabled:text-foreground/40 disabled:hover:scale-100"
          >
            <Plus className="h-3 w-3" strokeWidth={2.5} />
            {groups.length >= maxStyles ? "Style limit reached" : remaining <= 0 ? "Bouquet full" : "Add another style"}
          </button>
        </div>
      )}
    </div>
  );
}

function _OldRender_remove() {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
    </div>
  );
}

/* eslint-disable */
function __unused_old_render() {
  return (
    <>
      <button
        className="group flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border-subtle bg-cream/30 px-4 py-8"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background ring-1 ring-border-subtle">
          <Plus className="h-4 w-4" strokeWidth={2.25} />
        </span>
        <span className="text-[12px] font-semibold uppercase tracking-[0.14em]">{"Pick a balloon style"}</span>
      </button>
    </>
  );
}
/* eslint-enable */
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background ring-1 ring-border-subtle group-hover:bg-foreground group-hover:text-background group-hover:ring-foreground">
            <Plus className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em]">{placeholder}</span>
        </button>
      );
    }
    return (
      <div className="group flex items-center gap-3 rounded-2xl border border-foreground/15 bg-background p-2.5 shadow-[0_2px_10px_-6px_hsl(var(--foreground)/0.18)] transition-all hover:border-foreground/30 hover:shadow-[0_6px_18px_-8px_hsl(var(--foreground)/0.25)]">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[linear-gradient(135deg,hsl(var(--cream)/0.6),hsl(var(--background)))] ring-1 ring-border-subtle/60">
          {item.image ? (
            <img src={item.image} alt={item.name} className="h-full w-full object-contain p-1.5" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[9px] text-foreground/40">No image</div>
          )}
          <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-sage text-sage-foreground shadow-md ring-2 ring-background">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-semibold tracking-[-0.005em]">{item.name}</p>
          {item.price != null && item.price > 0 ? (
            <p className="mt-0.5 text-[11px] tabular-nums text-foreground/60">${item.price.toFixed(2)}</p>
          ) : (
            <p className="mt-0.5 text-[11px] text-foreground/55">Selected</p>
          )}
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-full border border-border-subtle bg-background px-3 py-1.5 text-[11px] font-semibold text-foreground/70 transition-all hover:border-foreground hover:text-foreground"
        >
          Change
        </button>
        <button
          type="button"
          aria-label="Remove"
          onClick={() => onRemove(0)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-foreground/45 transition-colors hover:bg-foreground/5 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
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
              className="group flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-subtle/80 bg-cream/30 p-2 text-center text-foreground/50 transition-all hover:-translate-y-0.5 hover:border-foreground/50 hover:bg-background hover:text-foreground hover:shadow-[0_4px_14px_-6px_hsl(var(--foreground)/0.18)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background ring-1 ring-border-subtle group-hover:bg-foreground group-hover:text-background group-hover:ring-foreground">
                <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em]">{placeholder}</span>
            </button>
          );
        }
        return (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-xl border border-foreground/25 bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--cream)/0.4))] shadow-[0_2px_10px_-4px_hsl(var(--foreground)/0.18)]">
            {item.image ? (
              <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2.5" />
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
          className="group flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border-subtle bg-cream/30 px-4 py-8 text-foreground/55 transition-all hover:-translate-y-0.5 hover:border-foreground/50 hover:bg-background hover:text-foreground hover:shadow-[0_8px_22px_-10px_hsl(var(--foreground)/0.25)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background ring-1 ring-border-subtle group-hover:bg-foreground group-hover:text-background group-hover:ring-foreground">
            <Plus className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em]">Pick a balloon style</span>
        </button>
      ) : (
        <ul className="space-y-2.5">
          {groups.map(({ item, count }) => (
            <li
              key={item.id}
              className="group flex items-center gap-3 rounded-2xl border border-foreground/15 bg-background p-2.5 shadow-[0_2px_10px_-6px_hsl(var(--foreground)/0.18)] transition-all hover:border-foreground/30 hover:shadow-[0_6px_18px_-8px_hsl(var(--foreground)/0.25)]"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[linear-gradient(135deg,hsl(var(--cream)/0.6),hsl(var(--background)))] ring-1 ring-border-subtle/60">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-contain p-1.5" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[9px] text-foreground/40">No image</div>
                )}
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-semibold tracking-[-0.005em]">{item.name}</p>
                <p className="mt-0.5 text-[11px] text-foreground/55">
                  Quantity in bouquet
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-cream/30 p-1">
                <button
                  type="button"
                  aria-label="Decrease"
                  onClick={() => onSetQty(item, count - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-background text-foreground/70 ring-1 ring-border-subtle transition-colors hover:bg-foreground hover:text-background hover:ring-foreground"
                >
                  <Minus className="h-3 w-3" strokeWidth={2.5} />
                </button>
                <span className="min-w-[1.5rem] text-center text-[14px] font-bold tabular-nums">{count}</span>
                <button
                  type="button"
                  aria-label="Increase"
                  onClick={() => onSetQty(item, count + 1)}
                  disabled={remaining <= 0}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-background ring-1 ring-foreground transition-all hover:scale-105 disabled:cursor-not-allowed disabled:bg-foreground/20 disabled:text-foreground/40 disabled:ring-foreground/20"
                >
                  <Plus className="h-3 w-3" strokeWidth={2.5} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {groups.length > 0 && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-foreground/55">
            <span className="font-semibold text-foreground">{totalSelected}</span>/{totalMax} balloons ·{" "}
            <span className="font-semibold text-foreground">{groups.length}</span>/{maxStyles} styles
          </p>
          <button
            type="button"
            onClick={onAdd}
            disabled={!canAddStyle}
            className="inline-flex items-center gap-1.5 rounded-full border border-foreground/25 bg-background px-3 py-1.5 text-[11.5px] font-semibold transition-all hover:border-foreground hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-foreground/25 disabled:hover:bg-background disabled:hover:text-foreground"
          >
            <Plus className="h-3 w-3" strokeWidth={2.5} />
            {groups.length >= maxStyles ? "Style limit reached" : remaining <= 0 ? "Bouquet full" : "Add another style"}
          </button>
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
    (rule.treatment_enabled ? sel.treatment !== null : true)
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
  return { bagTotal, treatmentTotal, total: bagTotal + treatmentTotal };
}