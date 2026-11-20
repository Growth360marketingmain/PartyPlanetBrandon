import { useState } from "react";
import { ArrowDown, Check, ShoppingBag, X } from "lucide-react";
import type { BouquetRule } from "@/lib/bouquet-rules";
import type { SlotItem } from "@/lib/bouquet-slots";
import { Button } from "@/components/ui/button";
import { ChristmasCartButton } from "@/components/christmas/ChristmasCartButton";
import { HalloweenCartButton } from "@/components/halloween/HalloweenCartButton";
import BouquetStudioCanvas from "../BouquetStudioCanvas";
import BalloonPhoto from "./BalloonPhoto";
import { QtyStepper } from "./BalloonCard";
import {
  groupSelection, steppedExtras, type StepKind, type SteppedSelection,
} from "../SteppedBouquetBuilder";

export type SummaryActions = {
  setQty: (kind: "topper" | "star" | "latex" | "weight", item: SlotItem, qty: number) => void;
  removeTopperAt: (index: number) => void;
  removeWeightAt: (index: number) => void;
  jumpTo: (step: StepKind) => void;
  canIncrease: (kind: "topper" | "star" | "latex" | "weight", item: SlotItem) => boolean;
};

type Props = {
  rule: BouquetRule;
  selection: SteppedSelection;
  actions: SummaryActions;
  productName: string;
  fallbackImage: string | null;
  basePrice: number;
  total: number;
  missing: { step: StepKind; label: string } | null;
  onAdd: () => boolean;
  onBuyNow: () => void;
  seasonal: "christmas" | "halloween" | null;
  /** Panel (desktop sticky) or sheet (mobile drawer). */
  variant: "panel" | "sheet";
  onClose?: () => void;
};

const money = (n: number) => `$${n.toFixed(2)}`;

/** "Your bouquet": live design, every pick with edit/remove, itemised total and the one order button. */
export default function BouquetSummary({
  rule, selection, actions, productName, fallbackImage, basePrice, total, missing, onAdd, onBuyNow, seasonal, variant, onClose,
}: Props) {
  const [view, setView] = useState<"design" | "photo">("design");
  const extras = steppedExtras(rule, selection);
  const hasPicks = selection.topper.length + selection.stars.length + selection.latex.length + selection.weight.length > 0;
  const sequential = rule.topper_pick_mode === "sequential" && rule.topper_count > 1;

  type Line = {
    key: string; kind: "topper" | "star" | "latex" | "weight"; item: SlotItem; count: number;
    meta: string; single?: { onRemove: () => void; step: StepKind };
  };
  const lines: Line[] = [];
  if (sequential || rule.topper_count === 1) {
    selection.topper.forEach((item, i) => lines.push({
      key: `t-${i}-${item.id}`, kind: "topper", item, count: 1,
      meta: sequential ? (rule.topper_pool_labels[i] ?? `Topper ${i + 1}`) : "Topper",
      single: { onRemove: () => actions.removeTopperAt(i), step: { kind: "topper", index: 0, label: "Topper" } },
    }));
  } else {
    groupSelection(selection.topper).forEach((g) => lines.push({ key: `t-${g.item.id}`, kind: "topper", item: g.item, count: g.count, meta: "Topper" }));
  }
  groupSelection(selection.stars).forEach((g) => lines.push({ key: `s-${g.item.id}`, kind: "star", item: g.item, count: g.count, meta: "Foil balloon" }));
  groupSelection(selection.latex).forEach((g) => lines.push({ key: `l-${g.item.id}`, kind: "latex", item: g.item, count: g.count, meta: "Latex balloon" }));
  if (rule.weight_count === 1) {
    selection.weight.forEach((item, i) => lines.push({
      key: `w-${i}-${item.id}`, kind: "weight", item, count: 1, meta: "Weight",
      single: { onRemove: () => actions.removeWeightAt(i), step: { kind: "weight" } },
    }));
  } else {
    groupSelection(selection.weight).forEach((g) => lines.push({ key: `w-${g.item.id}`, kind: "weight", item: g.item, count: g.count, meta: "Weight" }));
  }

  const panel = variant === "panel";

  return (
    <div className={panel ? "flex max-h-[calc(100vh-var(--header-height,6rem)-2rem)] flex-col overflow-y-auto overscroll-contain rounded-3xl border border-border-subtle bg-card shadow-card [scrollbar-width:thin]" : "flex flex-col"}>
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-foreground">Your bouquet</h2>
        <div className="ml-auto flex rounded-full bg-muted p-1 text-[13px] font-semibold" role="tablist" aria-label="Preview type">
          {(["design", "photo"] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={"min-h-9 rounded-full px-3 transition-colors " + (view === v ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground")}>
              {v === "design" ? "Your design" : "Example"}
            </button>
          ))}
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close bouquet preview"
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className={"relative mx-5 mt-4 shrink-0 overflow-hidden rounded-2xl bg-bg-warm ring-1 ring-inset ring-border-subtle/70 " + (panel ? "h-[clamp(200px,32vh,340px)]" : "h-[min(34vh,300px)]")}>
        {view === "design" ? (
          <div className="flex h-full w-full items-center justify-center px-4 py-3">
            <BouquetStudioCanvas rule={rule} selection={selection} showLegend={false} />
          </div>
        ) : (
          <div className="h-full w-full p-4"><BalloonPhoto src={fallbackImage} alt={`${productName} example`} width={800} /></div>
        )}
        {view === "design" && !hasPicks && (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-xl bg-card/95 px-4 py-3 text-center shadow-soft backdrop-blur">
            <p className="text-[15px] font-semibold text-foreground">Your bouquet starts here</p>
            <p className="mt-0.5 text-[14px] text-muted-foreground">Choose a balloon to see it here.</p>
          </div>
        )}
      </div>
      <p className="mx-5 mt-2 text-[12.5px] leading-snug text-muted-foreground">
        {view === "design" ? "Illustration of your picks — every bouquet is hand-tied in our Brandon shop." : "Example of this bouquet style."}
      </p>

      <div className="mt-3 px-5">
        {lines.length > 0 && (
          <ul className="divide-y divide-border-subtle" aria-label="Balloons in your bouquet">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-3 py-3 animate-in fade-in slide-in-from-bottom-1 duration-200 motion-reduce:animate-none">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-bg-warm p-1.5 ring-1 ring-inset ring-border-subtle/70">
                  <BalloonPhoto src={l.item.image} alt="" width={160} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-medium leading-snug text-foreground">{l.item.name}</p>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">{l.meta} · Included</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${l.item.name}`}
                      onClick={() => (l.single ? l.single.onRemove() : actions.setQty(l.kind, l.item, 0))}
                      className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2">
                    {l.single ? (
                      <button type="button" onClick={() => actions.jumpTo(l.single!.step)}
                        className="h-11 rounded-xl px-3 text-[14px] font-semibold text-sage ring-1 ring-inset ring-sage/35 transition-colors hover:bg-sage-soft">
                        Change
                      </button>
                    ) : (
                      <QtyStepper compact name={l.item.name} count={l.count}
                        canIncrease={actions.canIncrease(l.kind, l.item)}
                        onSetQty={(q) => actions.setQty(l.kind, l.item, q)} />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <dl className="mx-5 mt-auto space-y-1.5 border-t border-border-subtle pt-4 text-[14px]">
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Bouquet, balloons included</dt><dd className="tabular-nums text-foreground">{money(basePrice)}</dd></div>
        {extras.bagTotal > 0 && (
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Transport bag × {rule.bag_count}</dt><dd className="tabular-nums text-foreground">+{money(extras.bagTotal)}</dd></div>
        )}
        {extras.treatmentTotal > 0 && (
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Hi-Float treatment</dt><dd className="tabular-nums text-foreground">+{money(extras.treatmentTotal)}</dd></div>
        )}
      </dl>
      <div className="sticky bottom-0 bg-card px-5 pb-5 pt-3 shadow-[0_-10px_16px_-14px_hsl(var(--foreground)/0.25)]">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[16px] font-semibold text-foreground">Total</span>
          <span className="text-[22px] font-semibold tabular-nums tracking-[-0.01em] text-foreground">{money(total)}</span>
        </div>
        <div className="mt-3">
          <OrderButton missing={missing} total={total} onAdd={onAdd} onJump={actions.jumpTo} seasonal={seasonal} id={`bq-order-${variant}`} />
          {!missing && (
            <button type="button" onClick={onBuyNow}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-xl text-[14px] font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground">
              Or buy it now
            </button>
          )}
          <p className="mt-2 text-center text-[12.5px] text-muted-foreground">Final sale · custom bouquets can't be returned.</p>
        </div>
      </div>
    </div>
  );
}

/** The single checkout action: names the next missing choice, or adds the finished bouquet. */
export function OrderButton({
  missing, total, onAdd, onJump, seasonal, id,
}: {
  missing: { step: StepKind; label: string } | null;
  total: number;
  onAdd: () => boolean;
  onJump: (step: StepKind) => void;
  seasonal: "christmas" | "halloween" | null;
  id: string;
}) {
  const [added, setAdded] = useState(false);
  if (missing) {
    return (
      <Button id={id} size="lg" className="h-14 w-full text-[16px]" onClick={() => onJump(missing.step)}>
        <ArrowDown className="h-4 w-4" /> Next: {missing.label}
      </Button>
    );
  }
  if (seasonal === "christmas") return <div id={id} className="flex justify-center"><ChristmasCartButton id={`${id}-xm`} onAdd={onAdd} /></div>;
  if (seasonal === "halloween") return <div id={id} className="flex justify-center"><HalloweenCartButton id={`${id}-hw`} onAdd={onAdd} /></div>;
  return (
    <Button
      id={id}
      size="lg"
      className="h-14 w-full text-[16px]"
      onClick={() => {
        if (onAdd()) {
          setAdded(true);
          window.setTimeout(() => setAdded(false), 2400);
        }
      }}
    >
      {added ? <><Check className="h-4 w-4" strokeWidth={3} /> Added to cart</> : <><ShoppingBag className="h-4 w-4" /> Add bouquet to cart — {money(total)}</>}
    </Button>
  );
}
