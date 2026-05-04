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
          <WooProductCategorySection title="Balloons" editorial="balloons" perPage={10} />
          <WooProductCategorySection title="Birthdays" editorial="birthdays" perPage={10} />
          <WooProductCategorySection title="Costumes" editorial="costumes" perPage={10} />
          <WooProductCategorySection title="Seasonal" editorial="seasonal" perPage={10} />
          <WooProductCategorySection title="Party Supplies" editorial="party-supplies" perPage={10} />
          <WooProductCategorySection title="Themes & Occasions" editorial="themes-occasions" perPage={10} />
          <WorkShowcase />
          <CustomerReviews />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
