import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PartyPopper,
  Cake,
  Snowflake,
  Palette,
  Gift,
  Ghost,
  Shirt,
  Baby,
  Crown,
  Tag,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import pirateAsset from "@/assets/pirate.png.asset.json";
const pirateIcon = pirateAsset.url;
import partyAsset from "@/assets/party.png.asset.json";
const partyIcon = partyAsset.url;
import wreathAsset from "@/assets/wreath.png.asset.json";
const wreathIcon = wreathAsset.url;
import cutleryAsset from "@/assets/cutlery.png.asset.json";
const cutleryIcon = cutleryAsset.url;
import cakeAsset from "@/assets/birthday-cake.png.asset.json";
const cakeIcon = cakeAsset.url;
import discoAsset from "@/assets/disco-ball.png.asset.json";
const discoIcon = discoAsset.url;
import balloonsAsset from "@/assets/balloons.png.asset.json";
const balloonsIcon = balloonsAsset.url;
import cutlery2Asset from "@/assets/cutlery2.png.asset.json";
const colorIcon = cutlery2Asset.url;
import { useLiveWooCategories } from "@/lib/woo/useLiveWooCategories";
import { colorSwatchBackground, isLightSwatch } from "@/components/nav/icons/colorSwatch";
import { cn } from "@/lib/utils";

export type TopCategoryItem = {
  id: string | number;
  name: string;
  slug: string;
  href: string;
};

type IconValue = LucideIcon | { src: string; alt: string };

const pickIcon = (name: string, slug: string): IconValue => {
  const k = `${name} ${slug}`.toLowerCase();
  if (k.includes("balloon")) return { src: balloonsIcon, alt: "Balloons" };
  if (k.includes("birthday")) return { src: cakeIcon, alt: "Birthdays" };
  if (k.includes("costume")) return { src: pirateIcon, alt: "Costumes" };
  if (k.includes("party supply") || k.includes("party-supplies") || k.includes("supplies")) return { src: partyIcon, alt: "Party Supplies" };
  if (k.includes("season") || k.includes("holiday") || k.includes("christmas")) return { src: wreathIcon, alt: "Seasonal" };
  if (k.includes("color")) return { src: colorIcon, alt: "Shop by Color" };
  if (k.includes("theme") || k.includes("occasion")) return { src: discoIcon, alt: "Themes & Occasions" };
  if (k.includes("kid") || k.includes("baby")) return Baby;
  if (k.includes("women") || k.includes("men") || k.includes("apparel")) return Shirt;
  if (k.includes("gift")) return Gift;
  if (k.includes("milestone") || k.includes("golden")) return Crown;
  if (k.includes("magic") || k.includes("wand")) return Wand2;
  return Tag;
};

/**
 * Manual looping carousel of top-level Woo categories.
 * Landscape cards (icon left, label right), draggable + clickable + arrows.
 */
export const TopCategoryGrid = ({
  className,
  items,
}: {
  className?: string;
  /** When provided, render these items instead of top-level Woo categories. */
  items?: TopCategoryItem[];
}) => {
  const { tree, loading: liveLoading } = useLiveWooCategories();

  const tops: TopCategoryItem[] =
    items ??
    tree
      .filter((n) => !n.force_hidden && (n.visible_on_frontend ?? true))
      .filter((n) => (n.descendant_product_count ?? n.product_count ?? 0) > 0)
      .filter((n) => !/uncategorized/i.test(n.name))
      .map((n) => ({ id: n.id, name: n.name, slug: n.slug, href: `/shop/${n.slug}` }));

  const loading = items ? false : liveLoading;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    dragFree: true,
    containScroll: "trimSnaps",
    skipSnaps: false,
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  if (loading) {
    return (
      <div className={cn("flex gap-3 overflow-hidden", className)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[88px] w-[260px] shrink-0 animate-pulse rounded-2xl bg-foreground/5"
          />
        ))}
      </div>
    );
  }

  if (tops.length === 0) return null;

  return (
    <div className={cn("relative", className)}>
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-3 md:gap-4">
          {tops.map((cat) => {
            const swatchBg = cat.href.includes("shop-by-color")
              ? colorSwatchBackground(cat.slug)
              : null;
            const iconVal = pickIcon(cat.name, cat.slug);
            const isImage = typeof iconVal === "object" && "src" in iconVal;
            const LucideIconComp = isImage ? undefined : (iconVal as LucideIcon);
            return (
              <Link
                key={cat.id}
                to={cat.href}
                className="group flex h-[88px] w-[78%] shrink-0 items-center gap-4 rounded-2xl border border-header-border/70 bg-card px-4 shadow-[0_1px_2px_rgba(15,30,25,0.04),0_10px_24px_-18px_rgba(15,30,25,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-sage/40 hover:shadow-[0_4px_10px_-4px_rgba(15,30,25,0.08),0_20px_40px_-20px_rgba(15,30,25,0.25)] sm:w-[300px] md:w-[280px]"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sage-soft/60 text-sage transition-colors group-hover:bg-sage/15">
                  {swatchBg ? (
                    <span
                      aria-hidden="true"
                      className="h-8 w-8 rounded-full shadow-sm"
                      style={{
                        background: swatchBg,
                        boxShadow: isLightSwatch(cat.slug)
                          ? "inset 0 0 0 1px rgba(0,0,0,0.10)"
                          : "inset 0 1px 2px rgba(255,255,255,0.25)",
                      }}
                    />
                  ) : isImage ? (
                    <img
                      src={(iconVal as { src: string }).src}
                      alt={(iconVal as { alt: string }).alt}
                      className="h-10 w-10 object-contain"
                      loading="lazy"
                    />
                  ) : (
                    LucideIconComp && (
                      <LucideIconComp className="h-7 w-7" strokeWidth={1.75} />
                    )
                  )}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] font-semibold text-foreground">
                    {cat.name}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-foreground/50">
                    Shop now
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Arrows (desktop) — disabled at ends so no visible jump */}
      <button
        type="button"
        aria-label="Previous categories"
        onClick={() => emblaApi?.scrollPrev()}
        disabled={!canPrev}
        className="absolute -left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-header-border bg-card text-foreground/70 shadow-md transition hover:text-foreground disabled:pointer-events-none disabled:opacity-0 md:flex"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Next categories"
        onClick={() => emblaApi?.scrollNext()}
        disabled={!canNext}
        className="absolute -right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-header-border bg-card text-foreground/70 shadow-md transition hover:text-foreground disabled:pointer-events-none disabled:opacity-0 md:flex"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};

export default TopCategoryGrid;