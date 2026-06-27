import { Phone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import menuAsset from "@/assets/balloon-menu.png.asset.json";

const BalloonMenu = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Header />

    <section className="mx-auto w-full max-w-[1280px] px-4 md:px-6 pt-10 md:pt-14 pb-6 text-center">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.28em] text-party-green">
        The Balloon Menu
      </p>
      <h1 className="mt-3 font-display text-3xl md:text-5xl font-semibold tracking-tight">
        It's not a party without balloons.
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-sm md:text-base text-foreground/65">
        A visual reference of everything we offer in-store. Prices subject to change. Call to order or ask about balloon delivery.
      </p>
      <a
        href="tel:8133247325"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5"
      >
        <Phone className="h-3.5 w-3.5" aria-hidden />
        Call (813) 324-7325
      </a>
    </section>

    <section className="mx-auto w-full max-w-[1280px] px-4 md:px-6 pb-16 md:pb-20">
      <div className="overflow-hidden rounded-2xl border border-header-border/60 bg-card shadow-sm">
        <img
          src={menuAsset.url}
          alt="Party Planet balloon menu — bouquets, centerpieces, towers, latex and mylar bundles with prices"
          className="block h-auto w-full"
          loading="eager"
          decoding="async"
        />
      </div>
      <p className="mt-4 text-center text-[11.5px] uppercase tracking-[0.18em] text-foreground/45">
        Prices subject to change based on adjustments
      </p>
    </section>

    <Footer />
  </div>
);

export default BalloonMenu;