import { useState } from "react";
import { Link } from "react-router-dom";
import { Shirt, PartyPopper, Gift, TreePine, ArrowUpRight } from "lucide-react";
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

/** Borderless holiday edit (evergreen & gold): tabbed live in-stock picks per need.
 *  Tabbed Christmas quick-shop: one tap shows live in-stock picks per need. */
const HolidayQuickShop = () => {
  const [active, setActive] = useState(TABS[0].id);
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  return (
    <section aria-labelledby="holiday-hub-title" className="relative mx-auto mt-14 w-full max-w-[1450px] px-4 sm:px-6">
      <div>
        <div className="flex flex-col items-center text-center">
          <span className="h-px w-16 bg-xm-gold" aria-hidden />
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.32em] text-xm-green">The Holiday Edit</p>
          <h2 id="holiday-hub-title" className="mt-2 font-display text-3xl font-semibold tracking-tight text-xm-red sm:text-4xl">
            Everything for Christmas
          </h2>
          <div role="tablist" aria-label="Holiday categories" className="mt-6 flex max-w-full gap-6 overflow-x-auto border-b border-xm-gold/30 [scrollbar-width:none] sm:gap-10">
            {TABS.map((t) => {
              const on = t.id === active;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(t.id)}
                  className={`-mb-px inline-flex min-h-[44px] shrink-0 items-center gap-2 border-b-2 px-1 text-[13px] font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-gold ${
                    on
                      ? "border-xm-gold text-xm-red"
                      : "border-transparent text-foreground/60 hover:text-xm-red"
                  }`}
                >
                  <t.Icon className="h-4 w-4" aria-hidden />
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <p className="text-sm text-foreground/70">{tab.blurb}</p>
            <Link to={tab.href} className="inline-flex items-center gap-1 text-sm font-semibold text-xm-green underline-offset-4 hover:underline">
              Shop all <ArrowUpRight className="h-4 w-4" />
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
