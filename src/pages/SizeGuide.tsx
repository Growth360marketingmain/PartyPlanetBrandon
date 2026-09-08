import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import SEO from "@/components/SEO";
import { CostumeSizeTables } from "@/components/shop/pdp/CostumeSizeGuide";

const SizeGuide = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Costume Size Guide | Party Planet Brandon"
      description="Find your costume size fast. Approximate infant, toddler, kids, women's and men's costume measurements in inches, plus how to measure at home."
      canonical="https://partyplanetbrandon.com/size-guide"
    />
    <Header />
    <main>
      <div className="mx-auto w-full max-w-[900px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Costume Size Guide" }]} />
        <h1 className="mt-3 font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-foreground">
          Costume Size Guide
        </h1>
        <p className="mt-2 max-w-[62ch] text-[14.5px] leading-relaxed text-foreground/70">
          Costume sizing runs differently from everyday clothing. Measure first, then match the
          numbers below — not the age or the size you normally wear.
        </p>
        <CostumeSizeTables className="mt-7" />
        <p className="mt-8 text-[13.5px] leading-relaxed text-foreground/65">
          Still unsure? Call or text us at{" "}
          <a href="tel:+18133247325" className="font-semibold text-foreground underline-offset-2 hover:underline">
            (813) 324-7325
          </a>{" "}
          or stop by 939 Oakfield Dr, Brandon, FL 33511 and we'll help you find the right fit.
        </p>
      </div>
    </main>
    <Footer />
  </div>
);

export default SizeGuide;
