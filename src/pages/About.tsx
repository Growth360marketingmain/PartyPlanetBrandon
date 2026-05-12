import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Phone } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

import heroArchImg from "@/assets/about-hero-arch.jpg";
import shopInteriorImg from "@/assets/about-shop-interior.jpg";
import craftHandsImg from "@/assets/about-craft-hands.jpg";
import bouquetImg from "@/assets/work/balloon-bouquet-gold.jpg";
import blackGoldImg from "@/assets/work/balloon-black-gold.jpg";
import wallImg from "@/assets/work/balloon-wall-sage.jpg";
import babyShowerImg from "@/assets/work/balloon-baby-shower.jpg";
import rainbowKidsImg from "@/assets/work/balloon-rainbow-kids.jpg";

const SERVICES = [
  {
    title: "Custom Balloons",
    body: "Latex bags, mylar shapes, numbers and letters — plus bespoke bouquets in your exact colors.",
    img: rainbowKidsImg,
    href: "/shop/balloons",
  },
  {
    title: "Installations",
    body: "Organic arches, garlands, walls and corporate backdrops, designed and built in-house.",
    img: wallImg,
    href: "/shop",
  },
  {
    title: "Birthdays & Themes",
    body: "Tableware, banners, costumes and matching decor for every milestone — first to fiftieth.",
    img: babyShowerImg,
    href: "/shop/birthdays",
  },
];

const PROMISE = [
  {
    n: "01",
    title: "Hand-Built, In-House",
    body: "Every arch, garland and bouquet is built by our team — no off-the-shelf shortcuts.",
  },
  {
    n: "02",
    title: "Same-Day Across Tampa Bay",
    body: "Need it today? Pickup and same-day balloon delivery throughout Brandon and Tampa.",
  },
  {
    n: "03",
    title: "Everything Under One Roof",
    body: "Balloons, costumes, tableware, custom printing — the largest party selection in the region.",
  },
  {
    n: "04",
    title: "Obsessed With Details",
    body: "Color-matched, precisely inflated, perfectly spaced. We sweat the small stuff, every time.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background text-foreground selection:bg-sage/20">
      <Header />

      <main>
        {/* ═══════════════════════════════════════════════
           HERO — Editorial spread
           ═══════════════════════════════════════════════ */}
        <section className="relative w-full overflow-hidden">
          <div className="relative mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-12 pt-12 sm:pt-16 md:pt-24 pb-16 sm:pb-20 md:pb-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
              {/* Headline */}
              <div className="lg:col-span-7 relative z-10">
                <span className="inline-block px-3 py-1 mb-5 sm:mb-7 text-[10px] tracking-[0.22em] uppercase font-semibold border border-sage/40 text-sage rounded-full">
                  Established 2012 · Brandon, FL
                </span>
                <h1
                  className="font-display font-light leading-[0.9] tracking-tight"
                  style={{ fontSize: "clamp(44px, 9vw, 144px)" }}
                >
                  We don't <span className="italic">just</span> sell parties.
                </h1>
                <p className="mt-6 sm:mt-8 max-w-md text-[15px] sm:text-[16px] leading-relaxed text-foreground/65">
                  Party Planet started with a simple belief: every milestone deserves to look as
                  special as it feels. From a small balloon shop in Brandon to Tampa Bay's most
                  trusted name in celebrations.
                </p>
              </div>

              {/* Image card */}
              <div className="lg:col-span-5 relative mt-2 lg:mt-0">
                <div className="aspect-[4/5] overflow-hidden rounded-[20px] sm:rounded-[24px] shadow-pop ring-1 ring-foreground/10 transform lg:rotate-[2deg] transition-transform duration-700 hover:rotate-0">
                  <img
                    src={heroArchImg}
                    alt="Sage and blush balloon arch over a styled celebration table"
                    className="h-full w-full object-cover"
                    loading="eager"
                    width={800}
                    height={1000}
                  />
                </div>
                {/* Floating ampersand badge */}
                <div className="absolute -bottom-5 -left-5 sm:-bottom-6 sm:-left-6 grid h-20 w-20 sm:h-24 sm:w-24 place-items-center rounded-full bg-sage text-background font-display italic text-2xl sm:text-3xl shadow-[0_18px_40px_-12px_hsl(var(--sage)/0.5)]">
                  &amp;
                </div>
              </div>
            </div>

            {/* Right-aligned counter headline */}
            <div className="mt-12 sm:mt-14 md:mt-20">
              <h2
                className="font-display font-light leading-[0.9] tracking-tight text-sage text-right italic"
                style={{ fontSize: "clamp(44px, 9vw, 144px)" }}
              >
                We deliver them.
              </h2>
            </div>

            {/* CTAs */}
            <div className="mt-10 sm:mt-12 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 sm:px-7 py-3 sm:py-3.5 text-[13px] font-semibold tracking-tight text-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(15,23,42,0.5)]"
              >
                Shop the store
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="tel:8133247325"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-5 sm:px-6 py-3 sm:py-3.5 text-[13px] font-semibold text-foreground/80 transition-all hover:border-foreground/35 hover:text-foreground"
              >
                <Phone className="h-4 w-4" />
                (813) 324-7325
              </a>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           OUR CRAFT — Round portrait + stats
           ═══════════════════════════════════════════════ */}
        <section className="relative w-full bg-card/40 border-y border-foreground/[0.06]">
          <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-12 py-16 sm:py-24 md:py-32">
            <div className="grid md:grid-cols-2 gap-12 md:gap-16 lg:gap-24 items-center">
              {/* Round portrait */}
              <div className="relative mx-auto w-full max-w-sm md:max-w-none">
                <div className="relative aspect-square overflow-hidden rounded-full ring-1 ring-foreground/10 shadow-pop">
                  <img
                    src={craftHandsImg}
                    alt="Hands tying ribbons on a colorful balloon bouquet"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                {/* Layered red dot badge */}
                <div className="absolute top-3 right-3 sm:top-6 sm:right-6 grid h-20 w-20 sm:h-28 sm:w-28 place-items-center rounded-full bg-background p-2 shadow-md">
                  <div className="grid h-full w-full place-items-center rounded-full bg-[hsl(var(--logo-red))] text-background font-display italic text-xl">
                    PP
                  </div>
                </div>
              </div>

              {/* Text */}
              <div>
                <p className="eyebrow">Our craft</p>
                <h3
                  className="mt-3 font-display font-light leading-[1.05] tracking-tight"
                  style={{ fontSize: "clamp(28px, 4.5vw, 52px)" }}
                >
                  The architecture of <span className="italic text-sage">joy.</span>
                </h3>
                <div className="mt-6 sm:mt-7 space-y-4 sm:space-y-5 text-[15px] sm:text-[15.5px] leading-relaxed text-foreground/65 max-w-lg">
                  <p>
                    A balloon installation isn't just about the air — it's about the architecture
                    of joy. We specialize in custom decor that turns ordinary spaces into
                    immersive moments worth remembering.
                  </p>
                  <p>
                    Every organic garland and custom-printed balloon is built by hand, in-house,
                    by our Tampa Bay team — color matched, perfectly inflated, ready on time.
                  </p>
                </div>
                <div className="mt-10 sm:mt-12 grid grid-cols-3 gap-4 sm:gap-6 max-w-md">
                  <div>
                    <span className="block font-display text-3xl sm:text-4xl font-light text-sage leading-none">10+</span>
                    <span className="mt-2 block text-[10px] uppercase tracking-[0.16em] text-foreground/45 font-semibold">Years in Tampa Bay</span>
                  </div>
                  <div>
                    <span className="block font-display text-3xl sm:text-4xl font-light text-sage leading-none">50K+</span>
                    <span className="mt-2 block text-[10px] uppercase tracking-[0.16em] text-foreground/45 font-semibold">Balloons Inflated</span>
                  </div>
                  <div>
                    <span className="block font-display text-3xl sm:text-4xl font-light text-sage leading-none">4.9★</span>
                    <span className="mt-2 block text-[10px] uppercase tracking-[0.16em] text-foreground/45 font-semibold">Google Rating</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           WHAT WE DO — Three image cards
           ═══════════════════════════════════════════════ */}
        <section className="relative w-full">
          <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-12 py-16 sm:py-24 md:py-32">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 sm:mb-14">
              <div>
                <p className="eyebrow">What we do</p>
                <h2
                  className="mt-3 font-display font-light leading-[1.02] tracking-tight max-w-xl"
                  style={{ fontSize: "clamp(28px, 5vw, 60px)" }}
                >
                  Everything your party needs, <span className="italic text-sage">in one place.</span>
                </h2>
              </div>
              <Link
                to="/shop"
                className="group hidden md:inline-flex items-center gap-2 text-[13px] font-semibold text-foreground/70 hover:text-foreground"
              >
                See the full catalog
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
              {SERVICES.map((s, i) => (
                <Link
                  key={s.title}
                  to={s.href}
                  className={`group relative flex flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] bg-card ring-1 ring-foreground/[0.06] shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover ${
                    i === 1 ? "md:mt-12 sm:col-span-2 md:col-span-1" : ""
                  }`}
                >
                  <div className="relative aspect-[4/5] sm:aspect-[4/5] overflow-hidden">
                    <img
                      src={s.img}
                      alt={s.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="p-5 sm:p-6 md:p-7">
                    <h3 className="font-display text-[20px] sm:text-[22px] tracking-tight">{s.title}</h3>
                    <p className="mt-2 text-[13.5px] sm:text-[14px] leading-relaxed text-foreground/60">{s.body}</p>
                    <span className="mt-4 sm:mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-sage">
                      Explore
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           THE PLANET PROMISE — Numbered values
           ═══════════════════════════════════════════════ */}
        <section className="relative w-full bg-card/40 border-y border-foreground/[0.06]">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-6 lg:px-12 py-16 sm:py-24 md:py-32">
            <div className="text-center max-w-2xl mx-auto">
              <p className="eyebrow">Why Party Planet</p>
              <h2
                className="mt-3 font-display font-light leading-[1.05] tracking-tight"
                style={{ fontSize: "clamp(28px, 5vw, 60px)" }}
              >
                The Planet <span className="italic text-sage">Promise.</span>
              </h2>
            </div>
            <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-16 gap-y-10 sm:gap-y-12 max-w-3xl mx-auto">
              {PROMISE.map((p) => (
                <div key={p.n}>
                  <span className="block font-display italic text-2xl sm:text-3xl mb-2 sm:mb-3 text-sage">{p.n}</span>
                  <h4 className="text-[15px] font-bold uppercase tracking-[0.08em]">{p.title}</h4>
                  <p className="mt-2.5 sm:mt-3 text-[14px] sm:text-[14.5px] leading-relaxed text-foreground/60 max-w-sm">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           LOCAL — Big sage card
           ═══════════════════════════════════════════════ */}
        <section className="w-full">
          <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-12 py-16 sm:py-24 md:py-32">
            <div className="relative overflow-hidden rounded-[24px] sm:rounded-[32px] md:rounded-[44px] bg-sage text-background p-7 sm:p-10 md:p-20">
              {/* Decorative blur */}
              <div aria-hidden className="absolute right-[-12%] top-1/2 -translate-y-1/2 h-[140%] w-[60%] rounded-full bg-background/10 blur-3xl" />
              {/* Right photo (desktop) */}
              <div className="hidden lg:block absolute -right-12 -bottom-12 w-[42%] aspect-[4/5] rounded-[28px] overflow-hidden ring-4 ring-background/20 shadow-pop rotate-[3deg]">
                <img src={shopInteriorImg} alt="Inside the Party Planet shop" className="h-full w-full object-cover" loading="lazy" />
              </div>

              <div className="relative z-10 max-w-xl">
                <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-background/70">Local to Tampa Bay</p>
                <h2
                  className="mt-3 sm:mt-4 font-display font-light leading-[1.02] tracking-tight"
                  style={{ fontSize: "clamp(30px, 5.5vw, 68px)" }}
                >
                  From Brandon, <br />
                  <span className="italic">to the Bay.</span>
                </h2>
                <p className="mt-5 sm:mt-7 text-[15px] sm:text-[16px] leading-relaxed text-background/80 max-w-md">
                  We're not a national chain — we're your neighbors. Birthdays in South Tampa,
                  galas downtown, graduations in Brandon. We're on the ground, every day, making
                  Tampa Bay's celebrations land just right.
                </p>
                <div className="mt-7 sm:mt-8 flex flex-wrap gap-2 sm:gap-2.5">
                  {["Brandon", "Tampa", "Riverview", "Valrico", "Lakeland", "Plant City"].map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 rounded-full bg-background/15 backdrop-blur-sm px-3 sm:px-3.5 py-1.5 text-[11.5px] sm:text-[12px] font-semibold text-background ring-1 ring-background/20"
                    >
                      <MapPin className="h-3 w-3" />
                      {c}
                    </span>
                  ))}
                </div>
                {/* Tablet/mobile photo */}
                <div className="lg:hidden mt-8 aspect-[4/3] sm:aspect-[16/10] rounded-[20px] overflow-hidden ring-2 ring-background/20 shadow-pop">
                  <img src={shopInteriorImg} alt="Inside the Party Planet shop" className="h-full w-full object-cover" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           CTA — Centered finale
           ═══════════════════════════════════════════════ */}
        <section className="w-full">
          <div className="mx-auto w-full max-w-3xl px-5 sm:px-6 py-20 sm:py-28 md:py-36 text-center">
            <h2
              className="font-display font-light leading-[0.95] tracking-tight"
              style={{ fontSize: "clamp(36px, 7vw, 96px)" }}
            >
              Ready to lift your <br />
              <span className="italic text-sage">next event?</span>
            </h2>
            <p className="mt-5 sm:mt-6 mx-auto max-w-md text-[14.5px] sm:text-[15px] leading-relaxed text-foreground/60">
              Shop our collections online, call us for a custom quote, or stop by the shop in
              Brandon. We can't wait to help you celebrate.
            </p>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
              <Link
                to="/shop"
                className="w-full sm:w-auto px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-foreground text-background font-semibold text-[14px] tracking-tight transition-transform hover:scale-[1.03] shadow-[0_18px_40px_-18px_rgba(15,23,42,0.5)]"
              >
                Shop the store
              </Link>
              <a
                href="tel:8133247325"
                className="w-full sm:w-auto px-8 sm:px-9 py-3.5 sm:py-4 rounded-full border border-foreground/20 font-semibold text-[14px] text-foreground/80 hover:bg-foreground hover:text-background transition-all text-center"
              >
                Call (813) 324-7325
              </a>
            </div>
          </div>
        </section>

        {/* Decorative supporting strip */}
        <div className="pb-8 sm:pb-12">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-12 grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
            {[bouquetImg, blackGoldImg, wallImg, babyShowerImg].map((src, i) => (
              <div key={i} className="aspect-[4/3] overflow-hidden rounded-xl sm:rounded-2xl ring-1 ring-foreground/10">
                <img src={src} alt="" className="h-full w-full object-cover hover:scale-105 transition-transform duration-700" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
