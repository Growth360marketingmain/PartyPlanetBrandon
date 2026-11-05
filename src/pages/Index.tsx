import { FulfillmentStrip } from "@/components/shop/FulfillmentStrip";
import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import SEO from "@/components/SEO";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import Footer from "@/components/Footer";
import WooProductCategorySection from "@/components/WooProductCategorySection";
import RecentlyViewedSection from "@/components/shop/RecentlyViewedSection";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";

const RecommendedProducts = lazy(() => import("@/components/RecommendedProducts"));
const PromoBanners = lazy(() => import("@/components/PromoBanners"));
const WorkShowcase = lazy(() => import("@/components/WorkShowcase"));
const CustomerReviews = lazy(() => import("@/components/CustomerReviews"));
const HalloweenCountdownBar = lazy(() => import("@/components/halloween/HalloweenCountdownBar"));
const HalloweenQuickShop = lazy(() => import("@/components/halloween/HalloweenQuickShop"));
const SpiderWebs = lazy(() => import("@/components/halloween/SpiderWebs"));

const ChristmasCountdownBar = lazy(() => import("@/components/christmas/ChristmasCountdownBar"));
const HolidayQuickShop = lazy(() => import("@/components/christmas/HolidayQuickShop"));
const Snowfall = lazy(() => import("@/components/christmas/Snowfall"));

const SectionFallback = () => <div className="min-h-[400px]" aria-hidden />;

const Index = () => {
  const halloween = useHalloweenSeason();
  const christmas = useChristmasSeason();
  const xmas = christmas.active && !halloween.active;

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title={xmas
          ? "Christmas Party Supplies, Holiday Costumes & Balloon Bouquets | Party Planet Brandon FL"
          : "Halloween Animatronics, Costumes & Balloons | Party Planet Brandon FL"}
        description={xmas
          ? "Shop Christmas balloons, Santa suits, holiday tableware and decorations at Party Planet in Brandon, FL. In-store pickup, local bouquet delivery and nationwide shipping."
          : "Shop Halloween animatronics, animated props, costumes, masks and balloon decor at Party Planet in Brandon, FL. In-store pickup, local delivery and nationwide shipping."}
        path="/"
      />
      <Header />
      {halloween.active && (
        <Suspense fallback={null}>
          <HalloweenCountdownBar />
          <HalloweenQuickShop />
        </Suspense>
      )}
      {xmas && (
        <Suspense fallback={null}>
          <ChristmasCountdownBar />
        </Suspense>
      )}
      <main>
        <div className="relative">
          {halloween.active && (
            <Suspense fallback={null}>
              <SpiderWebs />
            </Suspense>
          )}
          {xmas && (
            <Suspense fallback={null}>
              <Snowfall />
            </Suspense>
          )}
          <Hero />
        </div>
        {xmas && (
          <Suspense fallback={<SectionFallback />}>
            <HolidayQuickShop />
          </Suspense>
        )}
        <FulfillmentStrip className="py-6" />
        <PopularCategories />
        <RecentlyViewedSection />
        <Suspense fallback={<SectionFallback />}>
          {xmas ? (
            <>
              <WooProductCategorySection
                title="Santa Suits & Holiday Costumes"
                editorial="seasonal-holiday"
                perPage={60}
                displayCount={4}
                sort="best_sellers"
                search="santa"
                nameIncludes={["santa", "elf", "christmas", "reindeer", "grinch"]}
              />
              <RecommendedProducts />
              <PromoBanners />
              <WooProductCategorySection
                title="Christmas Balloons"
                category="balloons"
                perPage={60}
                displayCount={4}
                sort="best_sellers"
                search="christmas"
                nameIncludes={["christmas", "santa", "snowflake", "holiday", "tree", "snowman"]}
              />
              <WooProductCategorySection
                title="Holiday Tableware & Decorations"
                editorial="seasonal-holiday"
                perPage={60}
                displayCount={4}
                sort="featured"
                search="christmas"
                nameIncludes={["christmas", "holiday", "winter", "snowflake", "merry"]}
              />
            </>
          ) : (
            <>
            <WooProductCategorySection
              title="Halloween Animatronics & Animated Props"
              category="decorations-props-animatronics"
              perPage={24}
              displayCount={4}
              sort="best_sellers"
              search="animated"
              nameIncludes={["animated", "animatronic"]}
            />
            <RecommendedProducts />
            <PromoBanners />
            <WooProductCategorySection
              title="Kids Halloween Costumes"
              editorial="kids-costumes"
              perPage={40}
              displayCount={4}
              sort="best_sellers"
            />
            <WooProductCategorySection
              title="Halloween Balloons & Decorations"
              category="halloween-balloons"
              perPage={40}
              displayCount={4}
              sort="featured"
            />
            </>
          )}

          <WooProductCategorySection
            title="Balloon Bouquets"
            category="bouquets"
            perPage={40}
            displayCount={4}
            sort="newest"
          />
          <WorkShowcase />
          <CustomerReviews />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
