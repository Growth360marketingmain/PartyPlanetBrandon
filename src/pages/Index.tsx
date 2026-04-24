import Header from "@/components/Header";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-16">
        <p className="text-sm text-header-muted">
          Navigation ready. Tell me what section to build next (hero, categories, product grid, footer…).
        </p>
      </main>
    </div>
  );
};

export default Index;
