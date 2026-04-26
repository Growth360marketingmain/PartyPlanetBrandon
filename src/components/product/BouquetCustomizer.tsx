import { useMemo, useState } from "react";
import { Check, ShieldCheck, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import OptionTile from "./OptionTile";
import ColorSlot, { type LatexColor } from "./ColorSlot";

const BASE_PRICE = 34.99;
const MAX_LATEX = 5;

const TOPPERS = [
  { id: "foil-number", label: "Foil Number", description: "Pick any number 0–9", icon: "🔢", price: 4 },
  { id: "foil-star", label: "Foil Star", description: "Classic celebration topper", icon: "⭐", price: 0 },
  { id: "mylar-character", label: "Mylar Character", description: "Themed character foil", icon: "🦄", price: 6 },
  { id: "custom-message", label: "Custom Message", description: "Up to 12 letters", icon: "💬", price: 8 },
] as const;

const LATEX_COLORS: LatexColor[] = [
  { id: "blush", name: "Blush", hex: "#f4c2c2" },
  { id: "ivory", name: "Ivory", hex: "#f5e9d7" },
  { id: "sage", name: "Sage", hex: "#a8b89a" },
];

const WEIGHTS = [
  { id: "standard", label: "Standard Foil Weight", description: "Holds bouquet steady", icon: "🎈", price: 0 },
  { id: "heart", label: "Heart Weight", description: "Romantic shaped weight", icon: "💖", price: 2 },
  { id: "star", label: "Star Weight", description: "Premium star shape", icon: "🌟", price: 2 },
] as const;

const BouquetCustomizer = () => {
  const [topperId, setTopperId] = useState<string | null>(null);
  const [colors, setColors] = useState<(LatexColor | null)[]>(Array(MAX_LATEX).fill(null));
  const [weightId, setWeightId] = useState<string | null>(null);

  const filledCount = colors.filter(Boolean).length;

  const topper = TOPPERS.find((t) => t.id === topperId);
  const weight = WEIGHTS.find((w) => w.id === weightId);

  const total = useMemo(
    () => BASE_PRICE + (topper?.price ?? 0) + (weight?.price ?? 0),
    [topper, weight],
  );

  const isValid = topperId !== null && weightId !== null && filledCount === MAX_LATEX;

  const setSlot = (idx: number, color: LatexColor) => {
    setColors((prev) => {
      const next = [...prev];
      next[idx] = color;
      return next;
    });
  };

  const fillAll = (color: LatexColor) => {
    setColors(Array(MAX_LATEX).fill(color));
  };

  const handleAddToCart = () => {
    toast({
      title: "Added to cart",
      description: `Custom Balloon Bouquet — $${total.toFixed(2)}`,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Title + Price */}
      <div>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Balloon Bouquets
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl leading-tight text-foreground">
          Custom Balloon Bouquet
        </h1>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-foreground">${total.toFixed(2)}</span>
          {(topper?.price || weight?.price) ? (
            <span className="text-sm text-muted-foreground">
              (base ${BASE_PRICE.toFixed(2)})
            </span>
          ) : null}
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          A hand-tied bouquet of 5 latex balloons with a statement topper, a coordinating
          weight, and a clear transport bag — ready to gift.
        </p>
      </div>

      <Separator />

      {/* 1. Topper */}
      <section aria-labelledby="topper-heading">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="topper-heading" className="text-[14px] font-semibold tracking-tight">
            1. Balloon Topper <span className="text-destructive">*</span>
          </h2>
          <span className="text-[12px] text-muted-foreground">
            {topper ? topper.label : "Choose one"}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {TOPPERS.map((t) => (
            <OptionTile
              key={t.id}
              icon={t.icon}
              label={t.label}
              description={t.description}
              priceModifier={t.price}
              selected={topperId === t.id}
              onSelect={() => setTopperId(t.id)}
            />
          ))}
        </div>
      </section>

      <Separator />

      {/* 2. Latex Colors */}
      <section aria-labelledby="latex-heading">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="latex-heading" className="text-[14px] font-semibold tracking-tight">
            2. Latex Balloon Colors <span className="text-destructive">*</span>
          </h2>
          <span className="text-[12px] text-muted-foreground">
            {filledCount} / {MAX_LATEX} filled
          </span>
        </div>
        <p className="mb-3 text-[12px] text-muted-foreground">
          Choose from 3 colors. Bouquet has 5 latex balloons max — tap a slot to assign a color.
        </p>

        <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
          {colors.map((c, i) => (
            <ColorSlot key={i} index={i} value={c} colors={LATEX_COLORS} onChange={(col) => setSlot(i, col)} />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-muted-foreground">Quick fill:</span>
          {LATEX_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => fillAll(c)}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-muted/50"
            >
              <span
                aria-hidden
                className="h-3 w-3 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: c.hex }}
              />
              All {c.name}
            </button>
          ))}
        </div>
      </section>

      <Separator />

      {/* 3. Weight */}
      <section aria-labelledby="weight-heading">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="weight-heading" className="text-[14px] font-semibold tracking-tight">
            3. Balloon Weight <span className="text-destructive">*</span>
          </h2>
          <span className="text-[12px] text-muted-foreground">
            {weight ? weight.label : "Choose one"}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {WEIGHTS.map((w) => (
            <OptionTile
              key={w.id}
              icon={w.icon}
              label={w.label}
              description={w.description}
              priceModifier={w.price}
              selected={weightId === w.id}
              onSelect={() => setWeightId(w.id)}
            />
          ))}
        </div>
      </section>

      <Separator />

      {/* 4. Transport Bag — included */}
      <section aria-labelledby="bag-heading">
        <h2 id="bag-heading" className="mb-2 text-[14px] font-semibold tracking-tight">
          4. Transport Bag
        </h2>
        <div className="flex items-center gap-3 rounded-[12px] border border-transparent bg-muted/40 px-3 py-3 ring-1 ring-black/[0.06]">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-black/10">
            <ShieldCheck className="h-5 w-5 text-foreground/70" />
          </span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-foreground">Clear Transport Bag</span>
              <Badge variant="secondary" className="gap-1">
                <Check className="h-3 w-3" /> Included
              </Badge>
            </div>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              All bouquets ship in a clear transport bag for safe delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Summary + CTA (sticky on mobile) */}
      <div className="sticky bottom-0 -mx-3 sm:mx-0 mt-2 border-t bg-background/95 px-3 py-3 backdrop-blur sm:static sm:rounded-[12px] sm:border sm:bg-card sm:p-4 sm:shadow-sm pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Total</p>
            <p className="text-xl font-semibold text-foreground">${total.toFixed(2)}</p>
          </div>
          <Button
            size="lg"
            disabled={!isValid}
            onClick={handleAddToCart}
            className="min-h-12 flex-1 sm:flex-none sm:min-w-[200px]"
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            {isValid ? "Add to Cart" : "Complete your bouquet"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BouquetCustomizer;