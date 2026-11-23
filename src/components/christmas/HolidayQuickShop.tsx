import { useState } from "react";
import { Link } from "react-router-dom";
import { Shirt, PartyPopper, Gift, TreePine, ArrowRight } from "lucide-react";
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

/** Holiday edit: one heading, plain underline tabs, and live in-stock picks per need. */
const HolidayQuickShop = () => {
  const [active, setActive] = useState(TABS[0].id);
  const tab = TABS.find((t) => t.id === active) ?? TABS[0];

  return (
    <section aria-labelledby="holiday-hub-title" className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] text-muted-foreground">The holiday edit</p>
          <h2
            id="holiday-hub-title"
            className="text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px] md:text-[28px]"
          >
            Everything for Christmas
          </h2>
        </div>
        <Link
          to={tab.href}
          className="group inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          Shop all
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Holiday categories"
        className="mt-5 flex max-w-full gap-6 overflow-x-auto border-b border-border-subtle [scrollbar-width:none] sm:gap-8"
      >
        {TABS.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              role="tab"
              id={`holiday-tab-${t.id}`}
              aria-selected={on}
              aria-controls="holiday-tabpanel"
              onClick={() => setActive(t.id)}
              className={`-mb-px inline-flex min-h-[46px] shrink-0 items-center gap-2 border-b-2 px-0.5 text-[14.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                on ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <t.Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              {t.label}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-[14.5px] text-muted-foreground">{tab.blurb}</p>

      <div id="holiday-tabpanel" role="tabpanel" aria-labelledby={`holiday-tab-${tab.id}`} className="mt-6">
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
          bare
        />
      </div>
    </section>
  );
};

export default HolidayQuickShop;
