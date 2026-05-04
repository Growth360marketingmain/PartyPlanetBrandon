import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import Footer from "@/components/Footer";
import WooProductCategorySection from "@/components/WooProductCategorySection";

const RecommendedProducts = lazy(() => import("@/components/RecommendedProducts"));
const PromoBanners = lazy(() => import("@/components/PromoBanners"));
const WorkShowcase = lazy(() => import("@/components/WorkShowcase"));
const CustomerReviews = lazy(() => import("@/components/CustomerReviews"));

const SectionFallback = () => <div className="min-h-[400px]" aria-hidden />;

const Index = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <Hero />
        <PopularCategories />
        <Suspense fallback={<SectionFallback />}>
          <RecommendedProducts />
          <PromoBanners />
          <WooProductCategorySection title="Latex Balloons" category="balloons" perPage={4} />
          <WooProductCategorySection title="Birthday Balloons" category="birthday-balloons" perPage={4} />
          <WooProductCategorySection title="Birthdays" editorial="birthdays" perPage={4} />
          <WooProductCategorySection title="Costumes" editorial="costumes" perPage={4} />
          <WooProductCategorySection title="Seasonal" editorial="seasonal" perPage={4} />
          <WooProductCategorySection title="Party Supplies" editorial="party-supplies" perPage={4} />
          <WooProductCategorySection title="Themes & Occasions" editorial="themes-occasions" perPage={4} />
          <WorkShowcase />
          <CustomerReviews />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
