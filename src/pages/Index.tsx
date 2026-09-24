import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import SEO from "@/components/SEO";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import Footer from "@/components/Footer";
import WooProductCategorySection from "@/components/WooProductCategorySection";
import RecentlyViewedSection from "@/components/shop/RecentlyViewedSection";
import { useHalloweenSeason } from "@/lib/season/halloween";

const RecommendedProducts = lazy(() => import("@/components/RecommendedProducts"));
const PromoBanners = lazy(() => import("@/components/PromoBanners"));
const WorkShowcase = lazy(() => import("@/components/WorkShowcase"));
const CustomerReviews = lazy(() => import("@/components/CustomerReviews"));
const HalloweenCountdownBar = lazy(() => import("@/components/halloween/HalloweenCountdownBar"));
const HalloweenQuickShop = lazy(() => import("@/components/halloween/HalloweenQuickShop"));
const SpiderWebs = lazy(() => import("@/components/halloween/SpiderWebs"));

const SectionFallback = () => <div className="min-h-[400px]" aria-hidden />;

const Index = () => {
  const halloween = useHalloweenSeason();

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title="Halloween Animatronics, Costumes & Balloons | Party Planet Brandon FL"
        description="Shop Halloween animatronics, animated props, costumes, masks and balloon decor at Party Planet in Brandon, FL. In-store pickup, local delivery and nationwide shipping."
        path="/"
      />
      <Header />
      {halloween.active && (
        <Suspense fallback={null}>
          <HalloweenCountdownBar />
          <HalloweenQuickShop />
        </Suspense>
      )}
      <main className={halloween.active ? "theme-halloween hw-main" : undefined}>
        <div className="relative">
          {halloween.active && (
            <Suspense fallback={null}>
              <SpiderWebs />
            </Suspense>
          )}
          <Hero />
        </div>
        <PopularCategories />
        <RecentlyViewedSection />
        <Suspense fallback={<SectionFallback />}>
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
