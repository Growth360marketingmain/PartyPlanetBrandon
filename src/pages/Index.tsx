import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";
import PromoBanners from "@/components/PromoBanners";
import ShopByColor from "@/components/ShopByColor";
import Footer from "@/components/Footer";
import ProductCategorySection, {
  type CategoryProduct,
} from "@/components/ProductCategorySection";

const placeholder = "/placeholder.svg";

const latexBalloons: CategoryProduct[] = [
  { name: "Dusk Blue Sempertex Balloons", image: placeholder, priceRange: "$11.99 – $24.99", href: "#" },
  { name: "Eucalyptus", image: placeholder, priceRange: "$3.99 – $26.99", href: "#" },
  { name: "Hot Pink", image: placeholder, priceRange: "$3.99 – $24.99", href: "#" },
  { name: "Imperial Red", image: placeholder, priceRange: "$3.99 – $26.99", href: "#" },
];

const costumes: CategoryProduct[] = [
  { name: "Classic Witch Costume", image: placeholder, priceRange: "$24.99 – $39.99", href: "#" },
  { name: "Superhero Cape Set", image: placeholder, priceRange: "$19.99 – $34.99", href: "#" },
  { name: "Princess Dress", image: placeholder, priceRange: "$29.99 – $49.99", href: "#" },
  { name: "Dinosaur Onesie", image: placeholder, priceRange: "$22.99 – $44.99", href: "#" },
];

const pinatas: CategoryProduct[] = [
  { name: "Number Piñata", image: placeholder, priceRange: "$19.99 – $29.99", href: "#" },
  { name: "Unicorn Piñata", image: placeholder, priceRange: "$24.99 – $34.99", href: "#" },
  { name: "Star Piñata", image: placeholder, priceRange: "$17.99 – $26.99", href: "#" },
  { name: "Donkey Piñata", image: placeholder, priceRange: "$21.99 – $31.99", href: "#" },
];

const Index = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <Hero />
        <PopularCategories />
        <ProductCategorySection title="Latex Balloons" products={latexBalloons} />
        <ProductCategorySection title="Costumes" products={costumes} />
        <ProductCategorySection title="Piñatas" products={pinatas} />
        <PromoBanners />
        <ShopByColor />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
