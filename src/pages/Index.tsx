import { FulfillmentStrip } from "@/components/shop/FulfillmentStrip";
import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import SEO from "@/components/SEO";
import Hero from "@/components/Hero";
import CategoryCircles from "@/components/home/CategoryCircles";
import PopularCategories from "@/components/PopularCategories";
import Footer from "@/components/Footer";
import WooProductCategorySection from "@/components/WooProductCategorySection";
import { useHalloweenSeason } from "@/lib/season/halloween";
import NewYearConfetti from "@/components/home/NewYearConfetti";

const PromoBanners = lazy(() => import("@/components/PromoBanners"));
const ProductVideoShowcase = lazy(() => import("@/components/home/ProductVideoShowcase"));
const CustomerReviews = lazy(() => import("@/components/CustomerReviews"));
const HalloweenCountdownBar = lazy(() => import("@/components/halloween/HalloweenCountdownBar"));
const HalloweenQuickShop = lazy(() => import("@/components/halloween/HalloweenQuickShop"));
const SpiderWebs = lazy(() => import("@/components/halloween/SpiderWebs"));

const NewYearFeatured = lazy(() => import("@/components/home/NewYearFeatured"));

const SectionFallback = () => <div className="min-h-[400px]" aria-hidden />;

const Index = () => {
  const halloween = useHalloweenSeason();

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title="New Year's Eve 2027 Party Supplies & Balloon Bouquets | Party Planet Brandon FL"
        description="Get countdown-ready with New Year's balloons, party hats, noisemakers, confetti and gold decor. Shop online at Party Planet in Brandon, FL, with scheduled bouquet delivery and store pickup on open days."
        path="/"
      />
      <Header />
      <NewYearConfetti />
      <CategoryCircles />
      {halloween.active && (
        <Suspense fallback={null}>
          <HalloweenCountdownBar />
          <HalloweenQuickShop />
        </Suspense>
      )}
      <main>
        <div className="relative">
          {halloween.active && (
            <Suspense fallback={null}>
              <SpiderWebs />
            </Suspense>
          )}
          <Hero />
        </div>
        <FulfillmentStrip className="pb-2" />
        <Suspense fallback={<SectionFallback />}><NewYearFeatured /></Suspense>
        <PopularCategories />
        <Suspense fallback={<SectionFallback />}>
          <PromoBanners />
          <WooProductCategorySection
            title="New Year's Balloons"
            category="balloons"
            seeAllHref="/shop/seasonal/new-years"
            perPage={60}
            displayCount={4}
            sort="best_sellers"
            search="new year"
            nameIncludes={["new year", "happy new", "2027", "cheers", "midnight", "countdown", "champagne"]}
          />
          <WooProductCategorySection
            title="New Year's Party Supplies"
            seeAllHref="/shop/seasonal/new-years"
            perPage={60}
            displayCount={4}
            sort="featured"
            search="new year"
            nameIncludes={["new year", "happy new", "2027", "tiara", "noisemaker", "horn", "top hat", "confetti", "cheers"]}
          />

          <WooProductCategorySection
            title="Balloon Bouquets"
            category="bouquets"
            perPage={40}
            displayCount={4}
            sort="newest"
          />
          <ProductVideoShowcase />
          <CustomerReviews />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
