import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import PromoBanners from "@/components/PromoBanners";
import ShopByColor from "@/components/ShopByColor";
import Footer from "@/components/Footer";
import ProductCategorySection, {
  type CategoryProduct,
} from "@/components/ProductCategorySection";
import { PRODUCTS } from "@/lib/woo";

const toCardProducts = (slugs: string[]): CategoryProduct[] =>
  slugs
    .map((slug) => PRODUCTS.find((p) => p.category === slug))
    .filter(Boolean)
    .flatMap(() => []) as CategoryProduct[];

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
const pinatas = productsForCategory("pinatas");

// silence unused helper
void toCardProducts;

const Index = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <Hero />
        <PopularCategories />
        <ProductCategorySection title="Latex Balloons" seeAllHref="/shop?category=balloons" products={latexBalloons} />
        <ProductCategorySection title="Costumes" seeAllHref="/shop?category=costumes" products={costumes} />
        <ProductCategorySection title="Piñatas" seeAllHref="/shop?category=pinatas" products={pinatas} />
        <PromoBanners />
        <ShopByColor />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
