import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PopularCategories from "@/components/PopularCategories";

const Index = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <Hero />
        <PopularCategories />
      </main>
    </div>
  );
};

export default Index;
