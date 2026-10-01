import { useState } from "react";
import { Phone, ZoomIn, Sparkles, MapPin, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import menuAsset from "@/assets/balloon-menu-new.png.asset.json";

const HOW_IT_WORKS = [
  {
    icon: Sparkles,
    title: "Browse the menu",
    body: "Scan our full balloon line-up — bouquets, centerpieces, towers, latex and mylar bundles.",
  },
  {
    icon: Phone,
    title: "Call to order",
    body: "Reach the store and we'll quote, style, and schedule your order in minutes.",
  },
  {
    icon: Truck,
    title: "Pick up or deliver",
    body: "Grab in-store the same day, or book a local delivery window for bouquets.",
  },
];

const BalloonMenu = () => {
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_0%,hsl(var(--footer-surface))_0%,transparent_70%)]"
        />
        <div className="relative mx-auto w-full max-w-[1280px] px-4 md:px-6 pt-12 md:pt-20 pb-8 text-center animate-fade-in">
          <span className="inline-flex items-center gap-2 rounded-full border border-header-border/70 bg-white/70 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.28em] text-party-green backdrop-blur">
            <Sparkles className="h-3 w-3" aria-hidden />
            The Balloon Menu
          </span>
          <h1 className="mt-5 font-display text-4xl md:text-6xl font-semibold tracking-tight">
            It's not a party <span className="italic text-party-green">without balloons.</span>
          </h1>
          <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-foreground/30 to-transparent" />
          <p className="mx-auto mt-5 max-w-2xl text-sm md:text-base text-foreground/65 leading-relaxed">
            A visual reference of everything we offer in-store. Prices subject to change.
            Call to order or ask about local balloon delivery.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="tel:8133247325"
              className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background shadow-[0_10px_30px_-12px_rgba(15,23,42,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.55)]"
            >
              <Phone className="h-3.5 w-3.5 transition-transform group-hover:rotate-[-8deg]" aria-hidden />
              Call (813) 324-7325
            </a>
            <Link
              to="/shop/balloons/bouquets"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-white/80 px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-foreground backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
            >
              Shop Bouquets
            </Link>
          </div>
        </div>
      </section>

      {/* Menu artifact */}
      <section className="mx-auto w-full max-w-[1280px] overflow-hidden px-4 md:px-6 pb-10">
        <div className="group relative">
          <div
            aria-hidden
            className="absolute -inset-6 rounded-[28px] bg-gradient-to-b from-foreground/[0.04] to-transparent blur-2xl"
          />
          <div className="relative overflow-hidden rounded-[20px] border border-header-border/70 bg-card shadow-[0_30px_60px_-30px_rgba(15,23,42,0.25)] transition-shadow duration-500 hover:shadow-[0_40px_80px_-30px_rgba(15,23,42,0.35)]">
            <button
              type="button"
              onClick={() => setZoomed(true)}
              aria-label="Open full-size balloon menu"
              className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-foreground/85 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-background opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 hover:bg-foreground"
            >
              <ZoomIn className="h-3 w-3" aria-hidden />
              Zoom
            </button>
            <img
              src={menuAsset.url}
              alt="Party Planet balloon menu — bouquets, centerpieces, towers, latex and mylar bundles with prices"
              className="block h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.015]"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
        <p className="mt-5 text-center text-[11.5px] uppercase tracking-[0.18em] text-foreground/45">
          Prices subject to change based on adjustments
        </p>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-[1280px] px-4 md:px-6 pb-16 md:pb-24">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {HOW_IT_WORKS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="group relative overflow-hidden rounded-2xl border border-header-border/70 bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(15,23,42,0.25)]"
              >
                <span className="absolute right-5 top-5 font-display text-[28px] font-semibold leading-none text-foreground/10">
                  0{i + 1}
                </span>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[hsl(var(--footer-surface))] text-party-green transition-transform duration-500 group-hover:scale-110">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-foreground/65">
                  {step.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* Store strip */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-header-border/70 bg-[hsl(var(--footer-surface))] px-6 py-5 md:flex-row md:gap-6">
          <div className="flex items-center gap-3 text-center md:text-left">
            <MapPin className="h-4 w-4 text-party-green" aria-hidden />
            <p className="text-[13px] text-foreground/75">
              Visit us in Brandon — same-day pickup on most bouquets.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-background transition-transform duration-300 hover:-translate-y-0.5"
          >
            Store Details
          </Link>
        </div>
      </section>

      {/* Lightbox */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Balloon menu — full size"
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fade-in"
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="Close"
            className="absolute right-5 top-5 rounded-full bg-white/15 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white hover:bg-white/25"
          >
            Close
          </button>
          <img
            src={menuAsset.url}
            alt="Party Planet balloon menu full size"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] max-w-[96vw] rounded-lg shadow-2xl animate-scale-in"
          />
        </div>
      )}

      <Footer />
    </div>
  );
};

export default BalloonMenu;