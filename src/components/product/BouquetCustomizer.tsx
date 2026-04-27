import { useMemo, useState, type ReactNode } from "react";
import { Check, Info, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import topperGold from "@/assets/products/topper-happy-bday-gold.png";
import topperNumber from "@/assets/products/topper-number-foil.png";
import topperHeart from "@/assets/products/topper-heart-red.png";
import topperChar from "@/assets/products/topper-character.png";

export type Topper = { id: string; name: string; price: number; image: string };
export type Weight = { id: string; name: string; price: number };

export const TOPPER_OPTIONS: Topper[] = [
  { id: "birthday-star", name: "Happy Birthday Star", price: 0, image: topperGold },
  { id: "number-one", name: "Number Topper", price: 4, image: topperNumber },
  { id: "heart", name: "Heart Topper", price: 3, image: topperHeart },
  { id: "graduation", name: "Character Topper", price: 5, image: topperChar },
];

const LATEX_COLORS = [
  "Red", "Pink", "Gold", "Silver", "White", "Black",
  "Blue", "Purple", "Green", "Yellow", "Rose Gold", "Pastel Blue",
];

const COLOR_CLASSES: Record<string, string> = {
  Red: "bg-red-500",
  Pink: "bg-pink-400",
  Gold: "bg-yellow-400",
  Silver: "bg-slate-300",
  White: "bg-white border border-black/15",
  Black: "bg-zinc-900",
  Blue: "bg-blue-500",
  Purple: "bg-purple-500",
  Green: "bg-green-500",
  Yellow: "bg-yellow-300",
  "Rose Gold": "bg-rose-300",
  "Pastel Blue": "bg-sky-200",
};

const WEIGHTS: Weight[] = [
  { id: "standard", name: "Standard Balloon Weight", price: 0 },
  { id: "premium", name: "Premium Foil Weight", price: 2 },
  { id: "themed", name: "Themed Balloon Weight", price: 4 },
];

const BASE_PRICE = 17.99;
const MAX_COLORS = 3;

type Props = {
  topper: Topper;
  onTopperChange: (t: Topper) => void;
  selectedColors: string[];
  onSelectedColorsChange: (c: string[]) => void;
};

const BouquetCustomizer = ({ topper, onTopperChange, selectedColors, onSelectedColorsChange }: Props) => {
  const [weight, setWeight] = useState<Weight>(WEIGHTS[0]);
  const [quantity, setQuantity] = useState(1);

  const total = useMemo(
    () => ((BASE_PRICE + topper.price + weight.price) * quantity).toFixed(2),
    [topper, weight, quantity],
  );

  const isValid = !!topper && selectedColors.length > 0 && !!weight;

  const toggleColor = (color: string) => {
    if (selectedColors.includes(color)) {
      onSelectedColorsChange(selectedColors.filter((c) => c !== color));
      return;
    }
    if (selectedColors.length < MAX_COLORS) {
      onSelectedColorsChange([...selectedColors, color]);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Balloon Bouquets</p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl leading-tight text-foreground">Standard Balloon Bouquet</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          Customize your bouquet with a topper, latex balloon colors, and a balloon weight. Clear transport bag included.
        </p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-foreground">${total}</span>
          <span className="text-[12px] text-muted-foreground">total · 938 in stock</span>
        </div>
      </header>

      <OptionBlock number={1} title="Choose your balloon topper" helper="Pick the foil centerpiece for your bouquet.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TOPPER_OPTIONS.map((t) => {
            const active = topper.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTopperChange(t)}
                aria-pressed={active}
                className={cn(
                  "group rounded-[14px] border bg-card p-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                  active ? "border-primary ring-2 ring-primary/40" : "border-border",
                )}
              >
                <div className={cn("aspect-square w-full overflow-hidden rounded-[10px]", active ? "bg-primary/5" : "bg-muted")}>
                  <img src={t.image} alt={t.name} className="h-full w-full object-contain p-2" />
                </div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <span className="text-[12px] font-semibold leading-tight text-foreground">{t.name}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
                </div>
                <p className="text-[11px] text-muted-foreground">{t.price ? `+$${t.price.toFixed(2)}` : "Included"}</p>
              </button>
            );
          })}
        </div>
      </OptionBlock>

      <OptionBlock number={2} title="Pick your latex colors" helper="Choose up to 3 colors — we'll mix them across the 5 latex balloons.">
        <p className="mb-2 text-[12px] font-medium text-muted-foreground">{selectedColors.length}/{MAX_COLORS} colors selected</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LATEX_COLORS.map((color) => {
            const selected = selectedColors.includes(color);
            const disabled = !selected && selectedColors.length >= MAX_COLORS;
            return (
              <button
                key={color}
                type="button"
                disabled={disabled}
                onClick={() => toggleColor(color)}
                aria-pressed={selected}
                className={cn(
                  "flex items-center gap-2 rounded-[12px] border bg-card p-2.5 text-left text-[13px] transition-all",
                  selected ? "border-primary ring-2 ring-primary/30 shadow-sm" : "border-border",
                  disabled ? "cursor-not-allowed opacity-40" : "hover:-translate-y-0.5 hover:shadow-sm",
                )}
              >
                <span className={cn("h-6 w-6 shrink-0 rounded-full ring-1 ring-black/10", COLOR_CLASSES[color])} />
                <span className="font-medium text-foreground">{color}</span>
                {selected && <Check className="ml-auto h-3.5 w-3.5 text-primary" />}
              </button>
            );
          })}
        </div>
      </OptionBlock>

      <OptionBlock number={3} title="Choose a balloon weight" helper="Anchors your bouquet so it stays put.">
        <div className="flex flex-col gap-2">
          {WEIGHTS.map((w) => {
            const active = weight.id === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setWeight(w)}
                aria-pressed={active}
                className={cn(
                  "flex w-full items-center justify-between rounded-[12px] border bg-card p-3.5 text-left transition-all hover:shadow-sm",
                  active ? "border-primary ring-2 ring-primary/30" : "border-border",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full border-2",
                      active ? "border-primary bg-primary" : "border-muted-foreground/40",
                    )}
                  >
                    {active && <Check className="h-3 w-3 text-primary-foreground" />}
                  </span>
                  <span className="text-[14px] font-semibold text-foreground">{w.name}</span>
                </div>
                <span className="text-[12px] text-muted-foreground">{w.price ? `+$${w.price.toFixed(2)}` : "Included"}</span>
              </button>
            );
          })}
        </div>
      </OptionBlock>

      <OptionBlock number={4} title="Transportation bag" helper="Automatically included with every bouquet.">
        <div className="flex items-start gap-3 rounded-[12px] border border-dashed border-border bg-muted/40 p-3.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card ring-1 ring-black/10">
            <Info className="h-4 w-4 text-foreground/70" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-foreground">Clear transport bag included</p>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Required for safe pick-up & delivery — this item cannot be removed.
            </p>
          </div>
        </div>
      </OptionBlock>

      <div className="sticky bottom-0 -mx-3 mt-2 border-t bg-background/95 px-3 py-3 backdrop-blur sm:static sm:mx-0 sm:rounded-[14px] sm:border sm:bg-card sm:p-4 sm:shadow-sm pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        {!isValid && (
          <p className="mb-2 text-center text-[12px] text-muted-foreground">
            Pick a topper, at least one latex color, and a weight to continue.
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Total</p>
              <p className="text-xl font-semibold text-foreground">${total}</p>
            </div>
            <div className="flex items-center gap-1 rounded-full border bg-card px-1 py-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-foreground hover:bg-muted"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-foreground hover:bg-muted"
              >
                +
              </button>
            </div>
          </div>
          <Button
            size="lg"
            disabled={!isValid}
            onClick={() =>
              toast({ title: "Added to cart", description: `Custom Balloon Bouquet × ${quantity} — $${total}` })
            }
            className="min-h-12 sm:min-w-[240px]"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add customized bouquet to cart
          </Button>
        </div>
      </div>
    </div>
  );
};

type OptionBlockProps = { number: number; title: string; helper: string; children: ReactNode };
const OptionBlock = ({ number, title, helper, children }: OptionBlockProps) => (
  <section className="rounded-[14px] border bg-card p-4 sm:p-5">
    <div className="mb-3 flex items-start gap-3">
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-semibold text-primary-foreground">
        {number}
      </span>
      <div>
        <h2 className="text-[15px] font-semibold leading-tight text-foreground">{title}</h2>
        <p className="mt-0.5 text-[12px] text-muted-foreground">{helper}</p>
      </div>
    </div>
    {children}
  </section>
);

export default BouquetCustomizer;