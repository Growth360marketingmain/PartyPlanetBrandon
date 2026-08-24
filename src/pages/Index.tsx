import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import Footer from "@/components/Footer";
import WooProductCategorySection from "@/components/WooProductCategorySection";
import { useHalloweenSeason } from "@/lib/season/halloween";

const RecommendedProducts = lazy(() => import("@/components/RecommendedProducts"));
const PromoBanners = lazy(() => import("@/components/PromoBanners"));
const WorkShowcase = lazy(() => import("@/components/WorkShowcase"));
const CustomerReviews = lazy(() => import("@/components/CustomerReviews"));
const HalloweenCountdownBar = lazy(() => import("@/components/halloween/HalloweenCountdownBar"));
const SpookyBackdrop = lazy(() => import("@/components/halloween/SpookyBackdrop"));
const Cobweb = lazy(() => import("@/components/halloween/Cobweb"));

const SectionFallback = () => <div className="min-h-[400px]" aria-hidden />;

const Index = () => {
  const halloween = useHalloweenSeason();

  return (
    <div className={`min-h-dvh w-full bg-background ${halloween.active ? "theme-halloween" : ""}`}>
      <Header />
      {halloween.active && (
        <Suspense fallback={null}>
          <HalloweenCountdownBar />
        </Suspense>
      )}
      <main className="relative">
        {halloween.active && (
          <Suspense fallback={null}>
            <SpookyBackdrop />
            <Cobweb corner="tl" />
            <Cobweb corner="tr" />
          </Suspense>
        )}

        <div className="relative z-[1]">
          <Hero />
          <PopularCategories />
          <Suspense fallback={<SectionFallback />}>
            <RecommendedProducts />
            <PromoBanners />
            <WooProductCategorySection
              title={halloween.active ? "Spooky Latex Balloons" : "Latex Balloons"}
              category="latex"
              perPage={40}
              displayCount={4}
              sort="best_sellers"
            />
            <WooProductCategorySection
              title="Birthday Balloons"
              category="birthday-balloons"
              perPage={40}
              displayCount={4}
              sort="featured"
            />
            <WooProductCategorySection
              title={halloween.active ? "Haunted Balloon Bouquets" : "Balloon Bouquets"}
              category="bouquets"
              perPage={40}
              displayCount={4}
              sort="newest"
            />
            <WorkShowcase />
            <CustomerReviews />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
