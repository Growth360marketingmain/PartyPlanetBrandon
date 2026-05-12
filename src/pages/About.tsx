import { Link } from "react-router-dom";
import { ArrowRight, Heart, MapPin, Package, PartyPopper, Phone, Sparkles, Truck, Users } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BrandLogo from "@/components/brand/BrandLogo";

import heroArchImg from "@/assets/about-hero-arch.jpg";
import shopInteriorImg from "@/assets/about-shop-interior.jpg";
import craftHandsImg from "@/assets/about-craft-hands.jpg";
import archImg from "@/assets/work/balloon-arch-pastel.jpg";
import bouquetImg from "@/assets/work/balloon-bouquet-gold.jpg";
import wallImg from "@/assets/work/balloon-wall-sage.jpg";
import blackGoldImg from "@/assets/work/balloon-black-gold.jpg";
import babyShowerImg from "@/assets/work/balloon-baby-shower.jpg";
import rainbowKidsImg from "@/assets/work/balloon-rainbow-kids.jpg";
import tropicalImg from "@/assets/work/balloon-tropical.jpg";
import columnImg from "@/assets/work/balloon-column.jpg";

const VALUE_PILLARS = [
  {
    icon: PartyPopper,
    title: "Hand-crafted celebrations",
    body: "Every arch, garland, and bouquet is built by our in-house team. We don't do off-the-shelf — we design, assemble, and deliver each piece to match your vision.",
    accent: "logo-red",
  },
  {
    icon: Truck,
    title: "Same-day across Tampa Bay",
    body: "Need balloons today? We offer same-day delivery throughout Brandon, Tampa, and surrounding areas. Your party doesn't wait, and neither do we.",
    accent: "logo-green",
  },
  {
    icon: Package,
    title: "Everything under one roof",
    body: "From mylar balloons and latex bags to costumes, tableware, and custom printing — we've curated the largest party selection in the region.",
    accent: "logo-blue",
  },
  {
    icon: Heart,
    title: "Obsessed with details",
    body: "Color matching, precise inflation, clean knots, perfect spacing. We treat every order like it's for our own family — because it usually is.",
    accent: "logo-purple",
  },
];

const STATS = [
  { value: "10+", label: "Years making Tampa Bay party-ready" },
  { value: "50K+", label: "Balloons inflated and counting" },
  { value: "4.9", label: "Average Google rating" },
  { value: "Same Day", label: "Delivery available" },
];

export default function About() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />

      <main>
        {/* ═══════════════════════════════════════════════════════════════
           HERO — Editorial magazine cover
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative w-full overflow-hidden bg-background">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-sage/[0.07] via-party-green/[0.03] to-transparent" />

          <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-12 md:pt-16 pb-16 md:pb-24">
            {/* Eyebrow centered */}
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card/70 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/60 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-sage" />
                Our story
              </div>
            </div>

            {/* Display headline centered */}
            <h1
              className="mt-6 mx-auto max-w-5xl text-center font-display font-light leading-[0.95] tracking-tight text-foreground"
              style={{ fontSize: "clamp(48px, 8vw, 112px)" }}
            >
              We don't just sell parties.
              <br />
              <span className="italic text-sage">We deliver them.</span>
            </h1>

            <p className="mt-7 mx-auto max-w-xl text-center text-[15.5px] leading-relaxed text-foreground/65">
              Party Planet started with a simple belief: every milestone deserves to look as
              special as it feels. From a small balloon shop in Brandon to Tampa Bay's most
              trusted name in celebrations.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-[13px] font-semibold tracking-tight text-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(15,23,42,0.5)]"
              >
                Shop the store
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="tel:8133247325"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-card/60 px-6 py-3.5 text-[13px] font-semibold text-foreground/80 backdrop-blur-sm transition-all hover:border-foreground/30 hover:text-foreground"
              >
                <Phone className="h-4 w-4" />
                (813) 324-7325
              </a>
            </div>

            {/* Magazine-cover image: full bleed wide */}
            <div className="mt-14 md:mt-20 relative">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[28px] ring-1 ring-foreground/10 shadow-pop">
                <img
                  src={heroArchImg}
                  alt="Elegant sage and blush balloon arch over a beautifully styled celebration table"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="eager"
                  width={1600}
                  height={900}
                />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />

                {/* Bottom-left location badge */}
                <div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground shadow-md backdrop-blur-sm">
                    <MapPin className="h-3 w-3 text-sage" />
                    Brandon, FL · Tampa Bay
                  </span>
                </div>

                {/* Bottom-right caption */}
                <div className="hidden sm:block absolute bottom-7 right-8 text-right">
                  <p className="font-display italic text-white/90 text-[15px] tracking-wide">
                    "Hand-built celebrations, since day one."
                  </p>
                </div>
              </div>

              {/* Two supporting images underneath */}
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-[20px] ring-1 ring-foreground/10 shadow-card">
                  <img
                    src={bouquetImg}
                    alt="Gold balloon bouquet"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-[20px] ring-1 ring-foreground/10 shadow-card">
                  <img
                    src={blackGoldImg}
                    alt="Black and gold balloon installation"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           STATS BAND
           ═══════════════════════════════════════════════════════════════ */}
        <section className="w-full section-band">
          <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
              {STATS.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="font-display text-[clamp(2rem,4vw,3rem)] font-light leading-none tracking-tight text-foreground">
                    {s.value}
                  </p>
                  <p className="mt-2 text-[12.5px] font-medium text-foreground/55 leading-snug">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           OUR STORY — Editorial split
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative w-full bg-background">
          <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20 items-center">
              {/* Image side */}
              <div className="relative order-2 lg:order-1">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] ring-1 ring-foreground/[0.06] shadow-pop">
                  <img
                    src={craftHandsImg}
                    alt="Hands tying ribbons on a colorful balloon bouquet"
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                {/* Secondary inset image (hidden on small) */}
                <div className="hidden md:block absolute -top-6 -left-6 w-[42%] aspect-[4/5] overflow-hidden rounded-[20px] ring-4 ring-background shadow-card">
                  <img
                    src={wallImg}
                    alt="Sage green organic balloon wall"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                {/* Floating accent card */}
                <div className="absolute -bottom-6 -right-4 sm:bottom-6 sm:-right-6 max-w-[220px] rounded-2xl border border-foreground/[0.07] bg-card p-5 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08),0_24px_48px_-28px_rgba(15,23,42,0.25)]">
                  <p className="font-display text-[17px] leading-[1.45] text-foreground">
                    "We treat every order like it's for our own family."
                  </p>
                  <p className="mt-2 text-[12px] font-medium text-foreground/50">
                    — The Party Planet team
                  </p>
                </div>
              </div>

              {/* Text side */}
              <div className="order-1 lg:order-2">
                <p className="eyebrow">How it started</p>
                <h2
                  className="mt-4 font-display font-light leading-[1.05] tracking-tight text-foreground"
                  style={{ fontSize: "clamp(32px, 5vw, 52px)" }}
                >
                  From a corner shop to
                  <br />
                  <span className="italic text-sage">Tampa Bay's party HQ.</span>
                </h2>

                <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-foreground/65 max-w-lg">
                  <p>
                    Party Planet was founded on a simple idea: people shouldn't have to run to five
                    different stores to throw one great party. We started small — just balloons and
                    a lot of heart — and word spread fast.
                  </p>
                  <p>
                    Today, we're a full-service party destination. Our team designs and builds custom
                    balloon arches, garlands, and bouquets in-house. We stock thousands of products
                    from costumes and tableware to seasonal decor and custom printing.
                  </p>
                  <p>
                    But the core hasn't changed: we're still a local shop that treats your birthday,
                    graduation, baby shower, or corporate launch like it's our own.
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-sage/10 text-sage ring-1 ring-sage/20">
                    <Users className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">Family-owned & operated</p>
                    <p className="text-[12.5px] text-foreground/55">Serving Tampa Bay since day one</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           WHAT WE DO — Services grid
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative w-full overflow-hidden bg-background">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-party-green/[0.04] to-transparent" />

          <div className="relative mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="text-center max-w-2xl mx-auto">
              <p className="eyebrow">What we do</p>
              <h2
                className="mt-4 font-display font-light leading-[1.05] tracking-tight text-foreground"
                style={{ fontSize: "clamp(32px, 5vw, 52px)" }}
              >
                Everything your party needs,
                <br />
                <span className="italic text-sage">in one place.</span>
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Card 1 */}
              <ServiceCard
                image={rainbowKidsImg}
                alt="Rainbow balloon bouquet"
                title="Balloons"
                description="Latex bags, mylar shapes, numbers, letters, and custom bouquets. Inflated and ready, or DIY — your call."
                href="/shop/balloons"
              />
              {/* Card 2 */}
              <ServiceCard
                image={babyShowerImg}
                alt="Baby shower balloon decor"
                title="Birthdays & Themes"
                description="From first birthdays to milestone decades. Themed tableware, banners, backdrops, and matching decor."
                href="/shop/birthdays"
              />
              {/* Card 3 */}
              <ServiceCard
                image={archImg}
                alt="Balloon arch installation"
                title="Custom Installations"
                description="Organic arches, garlands, walls, and corporate backdrops. Designed, built, and delivered by our team."
                href="/shop"
              />
              {/* Card 4 */}
              <ServiceCard
                image={bouquetImg}
                alt="Balloon bouquet delivery"
                title="Same-Day Delivery"
                description="Balloon bouquets and select party supplies delivered across Brandon, Tampa, and surrounding areas today."
                href="/shop"
              />
              {/* Card 5 */}
              <ServiceCard
                image={blackGoldImg}
                alt="Seasonal party decor"
                title="Seasonal & Holidays"
                description="Memorial Day, graduation, Halloween, Christmas, and every moment in between. Seasonal decor that ships fast."
                href="/shop/seasonal"
              />
              {/* Card 6 — costumes, no good image, use a solid color fallback */}
              <div className="group relative flex flex-col overflow-hidden rounded-[24px] border border-foreground/[0.06] bg-card shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover">
                <div className="relative h-[200px] overflow-hidden bg-gradient-to-br from-logo-purple/15 to-logo-blue/15">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display text-6xl font-light text-foreground/10">Costumes</span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-[20px] font-medium tracking-tight text-foreground">
                    Costumes & Accessories
                  </h3>
                  <p className="mt-2 flex-1 text-[14px] leading-relaxed text-foreground/60">
                    A curated selection of costumes, wigs, masks, and accessories for kids and adults. Perfect for Halloween, themed parties, and events.
                  </p>
                  <Link
                    to="/shop/costumes"
                    className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-sage transition-colors hover:text-sage/80"
                  >
                    Shop costumes
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           VALUE PILLARS
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative w-full section-band">
          <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="text-center max-w-2xl mx-auto">
              <p className="eyebrow">Why Party Planet</p>
              <h2
                className="mt-4 font-display font-light leading-[1.05] tracking-tight text-foreground"
                style={{ fontSize: "clamp(32px, 5vw, 52px)" }}
              >
                The difference is in
                <br />
                <span className="italic text-sage">the details.</span>
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {VALUE_PILLARS.map((p) => (
                <div
                  key={p.title}
                  className="group relative rounded-[24px] border border-foreground/[0.06] bg-card p-7 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <span
                    className="grid h-11 w-11 place-items-center rounded-xl text-background ring-1"
                    style={{
                      backgroundColor: `hsl(var(--${p.accent}))`,
                      boxShadow: `0 6px 16px -8px hsl(var(--${p.accent}) / 0.5)`,
                    }}
                  >
                    <p.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-[18px] font-medium tracking-tight text-foreground">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           LOCAL TAMPA BAY
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative w-full bg-background">
          <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20 items-center">
              {/* Text */}
              <div>
                <p className="eyebrow">Local to Tampa Bay</p>
                <h2
                  className="mt-4 font-display font-light leading-[1.05] tracking-tight text-foreground"
                  style={{ fontSize: "clamp(32px, 5vw, 52px)" }}
                >
                  We're not just <em className="text-sage">in</em> the community.
                  <br />
                  We're part of it.
                </h2>
                <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-foreground/65 max-w-lg">
                  <p>
                    From the neighborhoods of Brandon to downtown Tampa, St. Pete to Plant City —
                    we've helped celebrate birthdays, graduations, retirements, proposals, and
                    everything in between.
                  </p>
                  <p>
                    We're proud to be a local, family-owned shop. When you call us, you talk to
                    someone who lives here too. When we deliver, it's often to a street we've
                    been down a hundred times.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  {["Brandon", "Tampa", "Riverview", "Valrico", "Lakeland", "Plant City"].map(
                    (city) => (
                      <span
                        key={city}
                        className="inline-flex items-center rounded-full bg-sage/10 px-3.5 py-1.5 text-[12px] font-semibold text-sage ring-1 ring-sage/20"
                      >
                        <MapPin className="mr-1 h-3 w-3" />
                        {city}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Shop interior visual */}
              <div className="relative">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] ring-1 ring-foreground/[0.06] shadow-pop">
                  <img
                    src={shopInteriorImg}
                    alt="Inside the Party Planet shop in Brandon, FL"
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-foreground/25 via-transparent to-transparent" />
                </div>
                {/* Floating badge */}
                <div className="absolute -bottom-4 left-6 sm:bottom-6 sm:left-8 inline-flex items-center gap-3 rounded-2xl border border-foreground/[0.07] bg-card px-5 py-4 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08),0_24px_48px_-28px_rgba(15,23,42,0.25)]">
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage/70" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-sage" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">Now accepting orders</p>
                    <p className="text-[12px] text-foreground/55">Same-day delivery available</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════
           CTA — Final call to action
           ═══════════════════════════════════════════════════════════════ */}
        <section className="relative w-full overflow-hidden bg-background pb-20 md:pb-28">
          <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[32px] bg-foreground px-6 py-14 sm:px-12 sm:py-20 md:px-16 md:py-24 text-center">
              {/* Rainbow accent top bar */}
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-1.5"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, hsl(var(--logo-red)), hsl(var(--logo-yellow)), hsl(var(--logo-green)), hsl(var(--logo-blue)), hsl(var(--logo-purple)))",
                }}
              />

              {/* Subtle background pattern */}
              <div aria-hidden className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: "radial-gradient(circle at 20% 30%, hsl(var(--logo-yellow)) 0%, transparent 50%), radial-gradient(circle at 80% 70%, hsl(var(--logo-blue)) 0%, transparent 50%)",
                }}
              />

              <div className="relative mx-auto max-w-2xl">
                <BrandLogo size="sm" className="mx-auto mb-6" />
                <h2
                  className="font-display font-light leading-[1.05] tracking-tight text-background"
                  style={{ fontSize: "clamp(32px, 5vw, 56px)" }}
                >
                  Ready to make your next celebration
                  <span className="italic text-party-green"> unforgettable?</span>
                </h2>
                <p className="mt-5 mx-auto max-w-md text-[15px] leading-relaxed text-background/65">
                  Shop our collections online, call us for a custom quote, or stop by the shop.
                  We can't wait to help you party.
                </p>

                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    to="/shop"
                    className="group inline-flex items-center gap-2 rounded-full bg-party-green px-7 py-3.5 text-[14px] font-semibold tracking-tight text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-16px_hsl(var(--party-green)/0.5)]"
                  >
                    Shop the store
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <a
                    href="tel:8133247325"
                    className="inline-flex items-center gap-2 rounded-full border border-background/20 bg-background/10 px-7 py-3.5 text-[14px] font-semibold text-background backdrop-blur-sm transition-all duration-300 hover:bg-background/15"
                  >
                    <Phone className="h-4 w-4" />
                    (813) 324-7325
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   ServiceCard — reusable service card
   ────────────────────────────────────────────────────────────────────────── */
function ServiceCard({
  image,
  alt,
  title,
  description,
  href,
}: {
  image: string;
  alt: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      to={href}
      className="group relative flex flex-col overflow-hidden rounded-[24px] border border-foreground/[0.06] bg-card shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="relative h-[200px] overflow-hidden">
        <img
          src={image}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[20px] font-medium tracking-tight text-foreground">
          {title}
        </h3>
        <p className="mt-2 flex-1 text-[14px] leading-relaxed text-foreground/60">
          {description}
        </p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-sage transition-colors hover:text-sage/80">
          Shop now
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
