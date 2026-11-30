import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import WooProductCategorySection from "@/components/WooProductCategorySection";

const LINKS = [
  { label: "New Year's balloons", href: "/search?q=new%20year%20balloon" },
  { label: "2027 number balloons", href: "/search?q=number%20balloon" },
  { label: "Hats, tiaras & noisemakers", href: "/search?q=new%20year" },
  { label: "Gold & silver decor", href: "/search?q=gold%20decorations" },
];

/** Second half of the holiday homepage: pushes New Year's Eve online orders. */
const NewYearShowcase = () => (
  <section aria-labelledby="nye-title" className="mt-6">
    <div className="bg-[hsl(222_47%_11%)] text-white">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-12 md:flex-row md:items-end md:justify-between md:px-6 md:py-16">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-[13px] uppercase tracking-[0.18em] text-[hsl(43_74%_66%)]">
            <Sparkles className="h-4 w-4" aria-hidden /> Ring in 2027
          </p>
          <h2 id="nye-title" className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
            New Year's Eve, ready to celebrate
          </h2>
          <p className="mt-4 text-base text-white/75 md:text-lg">
            Gold and silver balloons, 2027 numbers, hats, tiaras and noisemakers. Order online now and pick up in Brandon or get bouquets delivered.
          </p>
        </div>
        <Link
          to="/search?q=new%20year"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[hsl(43_74%_66%)] px-6 py-3 text-[15px] font-semibold text-[hsl(222_47%_11%)] hover:bg-[hsl(43_74%_72%)] md:self-auto"
        >
          Shop New Year's <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap gap-2 px-4 pb-10 md:px-6">
        {LINKS.map((l) => (
          <Link key={l.href} to={l.href} className="rounded-full border border-white/25 px-4 py-2 text-sm text-white/90 hover:border-[hsl(43_74%_66%)] hover:text-white">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
    <WooProductCategorySection
      title="New Year's Balloons"
      category="balloons"
      perPage={60}
      displayCount={4}
      sort="best_sellers"
      search="new year"
      nameIncludes={["new year", "happy new", "2027", "cheers", "midnight", "countdown"]}
    />
    <WooProductCategorySection
      title="New Year's Party Supplies"
      perPage={60}
      displayCount={4}
      sort="featured"
      search="new year"
      nameIncludes={["new year", "happy new", "2027", "tiara", "noisemaker", "horn", "top hat", "confetti", "cheers"]}
    />
  </section>
);

export default NewYearShowcase;
