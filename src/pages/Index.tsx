import Header from "@/components/Header";
import Hero from "@/components/Hero";

const Index = () => {
  return (
    <div className="min-h-screen bg-[hsl(40_20%_94%)]">
      <div className="mx-auto w-full max-w-[1280px] bg-background shadow-[0_0_40px_-20px_hsl(0_0%_0%/0.15)]">
        <Header />
        <main>
          <Hero />
        </main>
      </div>
    </div>
  );
};

export default Index;
