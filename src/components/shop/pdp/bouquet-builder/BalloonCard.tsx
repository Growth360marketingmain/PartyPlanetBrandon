import { Check, Minus, Plus } from "lucide-react";
import type { SlotItem } from "@/lib/bouquet-slots";
import BalloonPhoto from "./BalloonPhoto";

type Common = {
  item: SlotItem;
  /** Small labels shown beside the price, e.g. "1st" / "2nd" for ordered toppers. */
  tags?: string[];
};

type SingleProps = Common & {
  mode: "single";
  selected: boolean;
  onSelect: () => void;
  selectLabel?: string;
};

type QtyProps = Common & {
  mode: "qty";
  count: number;
  canIncrease: boolean;
  /** Why "Add" is unavailable (cap reached), shown under the control. */
  blockedReason?: string | null;
  onSetQty: (qty: number) => void;
};

/** One balloon option: whole photo on a quiet frame, full name, price, one clear action. */
export default function BalloonCard(props: SingleProps | QtyProps) {
  const { item, tags = [] } = props;
  const selected = props.mode === "single" ? props.selected : props.count > 0;

  return (
    <li className="flex">
      <div
        className={
          "flex w-full flex-col rounded-2xl border bg-card p-2.5 transition-[border-color,box-shadow] duration-200 sm:p-3 " +
          (selected
            ? "border-sage shadow-[0_0_0_1px_hsl(var(--sage)),0_10px_24px_-16px_hsl(var(--sage)/0.6)]"
            : "border-border-subtle hover:border-foreground/25")
        }
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-bg-warm p-3 ring-1 ring-inset ring-border-subtle/70 sm:p-4">
          <BalloonPhoto src={item.image} alt={item.name} />
        </div>

        <div className="mt-3 flex flex-1 flex-col px-0.5">
          <p className="min-h-[2.75rem] text-[15px] font-medium leading-snug text-foreground">{item.name}</p>
          <div className="mt-1 flex min-h-6 items-center gap-1.5">
            <span className="text-[13px] text-muted-foreground">Included</span>
            {tags.map((t) => (
              <span key={t} className="rounded-full bg-sage-soft px-2 py-0.5 text-[11.5px] font-semibold text-sage">{t}</span>
            ))}
            {selected && (
              <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-sage text-sage-foreground" aria-hidden="true">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
            )}
          </div>
        </div>

        <div className="mt-3">
          {props.mode === "single" ? (
            <button
              type="button"
              aria-pressed={props.selected}
              onClick={props.onSelect}
              className={
                "flex h-11 w-full items-center justify-center gap-1.5 rounded-xl text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 " +
                (props.selected
                  ? "bg-sage-soft text-sage ring-1 ring-inset ring-sage/40"
                  : "bg-foreground/[0.06] text-foreground hover:bg-foreground/10")
              }
            >
              {props.selected ? (<><Check className="h-4 w-4" strokeWidth={2.75} /> Selected</>) : (props.selectLabel ?? "Choose")}
              <span className="sr-only"> {item.name}</span>
            </button>
          ) : props.count === 0 ? (
            <>
              <button
                type="button"
                disabled={!props.canIncrease}
                onClick={() => props.onSetQty(1)}
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-foreground/[0.06] text-[14px] font-semibold text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} /> Add
                <span className="sr-only"> {item.name}</span>
              </button>
              {!props.canIncrease && props.blockedReason && (
                <p className="mt-1.5 text-center text-[12px] leading-snug text-muted-foreground">{props.blockedReason}</p>
              )}
            </>
          ) : (
            <QtyStepper name={item.name} count={props.count} canIncrease={props.canIncrease} onSetQty={props.onSetQty} />
          )}
        </div>
      </div>
    </li>
  );
}

/** − / quantity / + control, 44px targets, instant feedback on change. */
export function QtyStepper({
  name, count, canIncrease, onSetQty, compact = false,
}: {
  name: string; count: number; canIncrease: boolean; onSetQty: (qty: number) => void; compact?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className={"flex h-11 items-center justify-between rounded-xl bg-sage-soft ring-1 ring-inset ring-sage/35 " + (compact ? "w-[8.5rem]" : "w-full")}
    >
      <button
        type="button"
        aria-label={`Remove one ${name}`}
        onClick={() => onSetQty(count - 1)}
        className="flex h-11 w-11 items-center justify-center rounded-xl text-sage transition-colors hover:bg-sage/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
      >
        <Minus className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <span
        key={count}
        aria-live="polite"
        className="min-w-[2ch] text-center text-[16px] font-semibold tabular-nums text-foreground animate-in zoom-in-75 fade-in duration-150 motion-reduce:animate-none"
      >
        {count}
      </span>
      <button
        type="button"
        aria-label={`Add one more ${name}`}
        disabled={!canIncrease}
        onClick={() => onSetQty(count + 1)}
        className="flex h-11 w-11 items-center justify-center rounded-xl text-sage transition-colors hover:bg-sage/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
