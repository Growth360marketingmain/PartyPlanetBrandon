import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLiveWooCategories } from "@/lib/woo/useLiveWooCategories";
import { HUB_ICONS, DEFAULT_HUB_ICON } from "@/lib/nav/hubIcons";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import pirateAsset from "@/assets/pirate.png.asset.json";
import balloonsAsset from "@/assets/balloons.png.asset.json";
import cakeAsset from "@/assets/cake.png.asset.json";
import rugbyAsset from "@/assets/rugby-ball.png.asset.json";

const HUB_IMAGE_OVERRIDES: Record<string, string> = {
  costumes: pirateAsset.url,
  balloons: balloonsAsset.url,
  birthdays: cakeAsset.url,
  "birthday-party": cakeAsset.url,
  "themes-occasions": rugbyAsset.url,
  "themes-and-occasions": rugbyAsset.url,
  themes: rugbyAsset.url,
};

// Pin the four hero hubs (and their accepted slug aliases) so the section
// always links to the right Shop sections regardless of Woo product counts.
const PINNED_HUBS: Array<{ label: string; slugs: string[] }> = [
  { label: "Costumes", slugs: ["costumes"] },
  { label: "Balloons", slugs: ["balloons"] },
  { label: "Birthdays", slugs: ["birthdays", "birthday-party"] },
  { label: "Themes & Occasions", slugs: ["themes-occasions", "themes-and-occasions", "themes"] },
];

type Tone = {
  bg: string;
  halo: string;
  accent: string;
  chip: string;
  ring: string;
};

type DisplayCategory = {
  id: number;
  label: string;
  hint: string;
  href: string;
  count: number;
  Icon: typeof DEFAULT_HUB_ICON;
  tone: Tone;
  image?: string;
};

const TONES: Tone[] = [
  {
    bg: "bg-[radial-gradient(130%_95%_at_50%_0%,hsl(358_90%_62%/0.32),transparent_65%),linear-gradient(180deg,hsl(12_85%_96%),hsl(358_70%_92%))]",
    halo: "bg-[radial-gradient(closest-side,hsl(358_90%_55%/0.45),transparent_72%)]",
    accent: "text-logo-red",
    chip: "bg-logo-red/10 text-logo-red",
    ring: "ring-logo-red/25",
  },
  {
    bg: "bg-[radial-gradient(130%_95%_at_50%_0%,hsl(215_95%_60%/0.32),transparent_65%),linear-gradient(180deg,hsl(210_90%_96%),hsl(215_85%_90%))]",
    halo: "bg-[radial-gradient(closest-side,hsl(215_95%_55%/0.45),transparent_72%)]",
    accent: "text-logo-blue",
    chip: "bg-logo-blue/10 text-logo-blue",
    ring: "ring-logo-blue/25",
  },
  {
    bg: "bg-[radial-gradient(130%_95%_at_50%_0%,hsl(285_85%_62%/0.32),transparent_65%),linear-gradient(180deg,hsl(290_85%_96%),hsl(285_70%_90%))]",
    halo: "bg-[radial-gradient(closest-side,hsl(285_85%_55%/0.45),transparent_72%)]",
    accent: "text-logo-purple",
    chip: "bg-logo-purple/10 text-logo-purple",
    ring: "ring-logo-purple/25",
  },
  {
    bg: "bg-[radial-gradient(130%_95%_at_50%_0%,hsl(145_70%_50%/0.32),transparent_65%),linear-gradient(180deg,hsl(140_70%_95%),hsl(145_60%_88%))]",
    halo: "bg-[radial-gradient(closest-side,hsl(145_70%_45%/0.45),transparent_72%)]",
    accent: "text-logo-green",
    chip: "bg-logo-green/10 text-logo-green",
    ring: "ring-logo-green/30",
  },
];

const PopularCategories = () => {
  const { tree, loading } = useLiveWooCategories();
  const categories: DisplayCategory[] = useMemo(() => {
    return PINNED_HUBS.map((pin, i) => {
      const match = pin.slugs
        .map((s) => tree.find((c) => c.slug === s))
        .find(Boolean);
      const slug = match?.slug ?? pin.slugs[0];
      const count = match?.descendant_product_count ?? 0;
      const image =
        HUB_IMAGE_OVERRIDES[slug] ??
        pin.slugs.map((s) => HUB_IMAGE_OVERRIDES[s]).find(Boolean);
      return {
        id: match?.id ?? -i,
        label: match ? decodeEntities(match.name) : pin.label,
        hint: count > 0 ? `${count.toLocaleString()} products` : "Shop now",
        href: `/shop/${slug}`,
        count,
        Icon: HUB_ICONS[slug] ?? DEFAULT_HUB_ICON,
        tone: TONES[i % TONES.length],
        image,
      };
    });
  }, [tree]);

  return (
    <section aria-labelledby="popular-categories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-10 sm:py-12 md:py-16">
        {/* Editorial header */}
        <div className="mb-6 sm:mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow text-foreground/55">Shop by category</span>
            <h2
              id="popular-categories-heading"
              className="mt-2 font-display text-[26px] sm:text-[32px] md:text-[40px] font-semibold tracking-tight text-foreground leading-[1.05]"
            >
              Popular Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground/70 hover:text-sage transition-colors group"
          >
            View all
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:gap-6 lg:grid-cols-4">
          {(loading && categories.length === 0
            ? Array.from({ length: 4 }).map((_, i) => ({ skeleton: true, i }))
            : categories
          ).map((catOrSkeleton: any, i: number) => {
            if (catOrSkeleton.skeleton) {
              return (
                <div
                  key={`s-${i}`}
                  className="aspect-[3/4] sm:aspect-[4/5] animate-pulse rounded-[24px] bg-muted/60 ring-1 ring-foreground/5"
                />
              );
            }
            const cat = catOrSkeleton as DisplayCategory;
            return (
            <Link
              key={cat.id}
              to={cat.href}
              aria-label={`Shop ${cat.label}`}
              className={`group relative flex flex-col items-center overflow-hidden rounded-[24px] ${cat.tone.bg} ring-1 ${cat.tone.ring} shadow-[0_1px_0_0_rgba(255,255,255,0.7)_inset,0_4px_20px_-4px_rgba(15,23,42,0.08),0_16px_40px_-16px_rgba(15,23,42,0.15)] transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_8px_24px_-4px_rgba(15,23,42,0.12),0_32px_56px_-20px_rgba(15,23,42,0.25)] p-5 sm:p-6 md:p-7`}
            >
              {/* Top-right hover arrow */}
              <span
                aria-hidden
                className={`absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 ring-1 ring-foreground/10 backdrop-blur-sm shadow-sm opacity-0 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 ${cat.tone.accent}`}
              >
                <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={2.5} />
              </span>

              {/* Icon / Image stage with halo */}
              <div className="relative flex flex-1 w-full min-h-[140px] sm:min-h-[160px] md:min-h-[180px] items-center justify-center">
                <span aria-hidden className={`absolute left-1/2 top-1/2 h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full ${cat.tone.halo} blur-2xl transition-all duration-500 group-hover:scale-110`} />
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt=""
                    aria-hidden
                    loading="lazy"
                    decoding="async"
                    className="relative h-[110px] w-[110px] sm:h-[130px] sm:w-[130px] md:h-[150px] md:w-[150px] object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.18)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.06]"
                  />
                ) : (
                  <cat.Icon
                    className={`relative h-[110px] w-[110px] sm:h-[130px] sm:w-[130px] md:h-[150px] md:w-[150px] ${cat.tone.accent} drop-shadow-[0_16px_28px_rgba(0,0,0,0.18)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.06]`}
                    strokeWidth={1.5}
                  />
                )}
              </div>

              {/* Label block */}
              <div className="relative z-10 mt-5 flex w-full flex-col items-center rounded-[16px] bg-white/90 px-4 py-4 text-center backdrop-blur-md ring-1 ring-foreground/[0.04] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <span className="font-display text-[17px] sm:text-[19px] md:text-[21px] font-bold text-foreground tracking-tight leading-tight">
                  {cat.label}
                </span>
                <span className={`mt-2 inline-flex items-center rounded-full px-2.5 py-[3px] text-[11px] sm:text-[12px] font-semibold tracking-wide ${cat.tone.chip}`}>
                  {cat.hint}
                </span>
              </div>
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PopularCategories;
