import WooProductCategorySection from "@/components/WooProductCategorySection";

/** Second half of the holiday homepage: pushes New Year's Eve online orders. */
const NewYearShowcase = () => (
  <section aria-label="New Year's Eve" className="mt-6">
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
