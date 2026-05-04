import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import Footer from "@/components/Footer";
import ProductCategorySection, {
  type CategoryProduct,
} from "@/components/ProductCategorySection";
import { PRODUCTS } from "@/lib/woo";

const RecommendedProducts = lazy(() => import("@/components/RecommendedProducts"));
const PromoBanners = lazy(() => import("@/components/PromoBanners"));
const WorkShowcase = lazy(() => import("@/components/WorkShowcase"));
const CustomerReviews = lazy(() => import("@/components/CustomerReviews"));

const SectionFallback = () => <div className="min-h-[400px]" aria-hidden />;

const productsForCategory = (cat: string): CategoryProduct[] =>
  PRODUCTS.filter((p) => p.category === cat)
    .slice(0, 4)
    .map((p) => ({
      name: p.name,
      image: p.images[0],
      priceRange: p.salePrice
        ? `$${p.salePrice.toFixed(2)} – $${p.price.toFixed(2)}`
        : `$${p.price.toFixed(2)}`,
      href: `/product/${p.slug}`,
    }));

const latexBalloons = productsForCategory("balloons");
const costumes = productsForCategory("costumes");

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
          <ProductCategorySection title="Latex Balloons" seeAllHref="/shop?category=balloons" products={latexBalloons} />
          <ProductCategorySection title="Costumes" seeAllHref="/shop?category=costumes" products={costumes} />
          <WorkShowcase />
          <CustomerReviews />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
