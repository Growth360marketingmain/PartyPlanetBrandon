import { useState } from "react";
import { Link } from "react-router-dom";
import { Shirt, PartyPopper, UtensilsCrossed, Gift, TreePine, ArrowUpRight } from "lucide-react";
import WooProductCategorySection from "@/components/WooProductCategorySection";

type Tab = {
  id: string;
  label: string;
  blurb: string;
  Icon: typeof Shirt;
  search: string;
  nameIncludes: string[];
  category?: string;
  editorial?: string;
  href: string;
};

const TABS: Tab[] = [
  {
    id: "costumes", label: "Santa & Costumes", Icon: Shirt,
    blurb: "Santa suits, elf outfits, hats, beards and reindeer antlers.",
    editorial: "seasonal-holiday", search: "santa",
    nameIncludes: ["santa", "elf", "reindeer", "grinch", "beard", "antler"],
    href: "/search?q=santa",
  },
  {
    id: "balloons", label: "Balloons & Bouquets", Icon: PartyPopper,
    blurb: "Christmas trees, snowflakes and candy canes. Bouquets deliver locally or pick up.",
    category: "balloons", search: "christmas",
    nameIncludes: ["christmas", "santa", "snowflake", "snowman", "holiday", "candy cane", "tree"],
    href: "/search?q=christmas%20balloon",
  },
  {
    id: "tableware", label: "Tableware", Icon: UtensilsCrossed,
    blurb: "Plates, napkins, cups and table covers for the holiday table.",
    search: "christmas",
    nameIncludes: ["plate", "napkin", "cup", "table cover", "tablecover", "cutlery", "tableware", "runner"],
    href: "/search?q=christmas%20plates",
  },
  {
    id: "stuffers", label: "Stocking Stuffers", Icon: Gift,
    blurb: "Party favors, headbands, glasses and fun little gifts.",
    search: "christmas",
    nameIncludes: ["stocking", "headband", "glasses", "bell", "favor", "toy", "sticker", "gift", "hat"],
    href: "/search?q=christmas%20favors",
  },
  {
    id: "decor", label: "Decor", Icon: TreePine,
    blurb: "Garlands, wreaths, banners and centerpieces.",
    search: "christmas",
    nameIncludes: ["garland", "wreath", "banner", "centerpiece", "decor", "ornament", "snowflake", "tree", "sign", "inflatable", "light"],
    href: "/search?q=christmas%20decorations",
  },
];

/** Tabbed Christmas quick-shop: one tap shows live in-stock picks per need. */
const HolidayQuickShop = () => {
  const [active, setActive] = useState(TABS[0].id);
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  return (
    <section aria-labelledby="holiday-hub-title" className="relative mx-auto mt-10 w-full max-w-[1450px] px-4 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-xm-red/20 bg-xm-cream">
        <div className="xm-stripe h-2 w-full" aria-hidden />
        <div className="px-4 pt-6 sm:px-8 sm:pt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-xm-red">Holiday Quick-Shop</p>
          <h2 id="holiday-hub-title" className="mt-1 font-display text-2xl font-bold text-xm-green sm:text-3xl">
            What do you need for Christmas?
          </h2>
          <div role="tablist" aria-label="Holiday categories" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {TABS.map((t) => {
              const on = t.id === active;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(t.id)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-green ${
                    on
                      ? "border-xm-red bg-xm-red text-xm-snow shadow-md"
                      : "border-xm-green/25 bg-background text-xm-green hover:-translate-y-0.5 hover:border-xm-red hover:text-xm-red"
                  }`}
                >
                  <t.Icon className="h-4 w-4" aria-hidden />
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-foreground/75">{tab.blurb}</p>
            <Link to={tab.href} className="inline-flex items-center gap-1 text-sm font-bold text-xm-red hover:underline">
              See all <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div role="tabpanel" className="pb-4">
          <WooProductCategorySection
            key={tab.id}
            title={tab.label}
            category={tab.category}
            editorial={tab.editorial}
            perPage={100}
            displayCount={4}
            sort="best_sellers"
            search={tab.search}
            nameIncludes={tab.nameIncludes}
            seeAllHref={tab.href}
            strict
          />
        </div>
      </div>
    </section>
  );
};

export default HolidayQuickShop;
