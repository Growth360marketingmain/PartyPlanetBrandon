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

// ─── Constants ────────────────────────────────────────────────────────────────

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
  { label: "Costumes",          slugs: ["costumes"] },
  { label: "Balloons",          slugs: ["balloons"] },
  { label: "Birthdays",         slugs: ["birthdays", "birthday-party"] },
  { label: "Themes & Occasions",slugs: ["themes-occasions", "themes-and-occasions", "themes"] },
];

type Tone = { accent: string; wash: string };

const TONES: Tone[] = [
  { accent: "text-logo-red",    wash: "bg-[hsl(12_60%_97%)]" },
  { accent: "text-logo-blue",   wash: "bg-[hsl(210_60%_97%)]" },
  { accent: "text-logo-purple", wash: "bg-[hsl(285_50%_97%)]" },
  { accent: "text-logo-green",  wash: "bg-[hsl(140_45%_97%)]" },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type DisplayCategory = {
  id: number;
  label: string;
  href: string;
  count: number;
  Icon: typeof DEFAULT_HUB_ICON;
  tone: Tone;
  image?: string;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const CategoryCardSkeleton = () => (
  <div className="aspect-square animate-pulse rounded-2xl bg-muted/60 ring-1 ring-foreground/5" />
);

const CategoryCard = ({ cat }: { cat: DisplayCategory }) => (
  <Link
    to={cat.href}
    aria-label={`Shop ${cat.label}`}
    className="group flex flex-col items-center gap-3 text-center focus-visible:outline-none"
  >
    <div
      className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl ${cat.tone.wash} ring-1 ring-foreground/[0.06] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:ring-foreground/15 group-focus-visible:ring-2 group-focus-visible:ring-foreground/40`}
    >
      {cat.image ? (
        <img
          src={cat.image}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className="h-[62%] w-[62%] object-contain transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <cat.Icon
          className={`h-[52%] w-[52%] ${cat.tone.accent} transition-transform duration-500 ease-out group-hover:scale-105`}
          strokeWidth={1.5}
        />
      )}
    </div>
    <span className="font-display text-[15px] font-semibold tracking-tight text-foreground sm:text-[16px] md:text-[17px]">
      {cat.label}
    </span>
  </Link>
);

// ─── Main component ───────────────────────────────────────────────────────────

const PopularCategories = () => {
  const { tree, loading } = useLiveWooCategories();

  const categories: DisplayCategory[] = useMemo(() =>
    PINNED_HUBS.map((pin, i) => {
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
        href: `/shop/${slug}`,
        count,
        Icon: HUB_ICONS[slug] ?? DEFAULT_HUB_ICON,
        tone: TONES[i % TONES.length],
        image,
      };
    }),
  [tree]);

  const showSkeletons = loading && categories.every((c) => c.count === 0);

  return (
    <section aria-labelledby="popular-categories-heading" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 py-10 sm:px-4 sm:py-12 md:px-6 md:py-16">

        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <span className="eyebrow text-foreground/55">Shop by category</span>
            <h2
              id="popular-categories-heading"
              className="mt-2 font-display text-[26px] font-semibold leading-[1.05] tracking-tight text-foreground sm:text-[32px] md:text-[40px]"
            >
              Popular Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="group hidden items-center gap-1.5 text-[13px] font-semibold text-foreground/70 transition-colors hover:text-sage sm:inline-flex
              focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-4"
          >
            View all
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:gap-6 lg:grid-cols-4">
          {showSkeletons
            ? Array.from({ length: 4 }).map((_, i) => <CategoryCardSkeleton key={i} />)
            : categories.map((cat) => <CategoryCard key={cat.id} cat={cat} />)
          }
        </div>

      </div>
    </section>
  );
};

export default PopularCategories;
