import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle, Phone, Mail, MapPin } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import StoreMap, { STORE_LOCATION, STORE_DIRECTIONS_URL } from "@/components/StoreMap";

import storeMainAsset from "@/assets/about/store-exterior.jpg.asset.json";
import gallery1Asset from "@/assets/about/store-gallery-tableware-aisle.jpg.asset.json";
import gallery2Asset from "@/assets/about/store-gallery-latex-wall.jpg.asset.json";
import gallery3Asset from "@/assets/about/store-gallery-kids-aisle.jpg.asset.json";
import team1Img from "@/assets/about/team-manager.png.asset.json";
import team2Img from "@/assets/about/team-owner.png.asset.json";

const GALLERY = [
  { src: (gallery1Asset as unknown as { url: string }).url, alt: "Rainbow-organized aisle of tableware, plates, cups and party supplies at Party Planet Brandon" },
  { src: (gallery2Asset as unknown as { url: string }).url, alt: "Wall of professional-grade Tuftex and Sempertex latex balloon bags in every color at Party Planet Brandon" },
  { src: (gallery3Asset as unknown as { url: string }).url, alt: "Kids themed party aisle with character tableware and balloons at Party Planet Brandon" },
];

const TEAM = [
  {
    name: "Christine",
    role: "Store Manager & Balloon Designer",
    bio: "",
    img: (team1Img as unknown as { url: string }).url,
  },
  {
    name: "Patrick",
    role: "STORE MANAGER & BALLOON DESIGNER",
    bio: "",
    img: (team2Img as unknown as { url: string }).url,
  },
];

export default function About() {
  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-background text-foreground selection:bg-sage/20">
      <SEO
        title="About Party Planet Brandon — Local Party Supply Store"
        description="Family-owned party supply store and custom event decorator in Brandon, Florida. Meet our team, visit our store, and see what we do."
        path="/about"
      />
      <Header />

      <main className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* ═══════════════════════════════════════════════
           ABOUT THE STORE
           ═══════════════════════════════════════════════ */}
        <section className="pt-10 pb-6 sm:pt-16 sm:pb-10">
          <span className="eyebrow">About us</span>
          <h1
            className="mt-3 font-display font-light leading-[1.05] tracking-tight"
            style={{ fontSize: "clamp(36px, 6vw, 72px)" }}
          >
            Your local party <span className="italic text-sage">headquarters.</span>
          </h1>
          <div className="mt-6 grid gap-6 sm:mt-8 sm:grid-cols-2 sm:gap-10">
            <p className="text-[15px] leading-relaxed text-foreground/65">
              Party Planet has been Brandon's go-to party store since 2012. What started as a small balloon shop
              has grown into Tampa Bay's most trusted destination for celebrations of every kind — birthdays,
              weddings, graduations, baby showers, corporate events, and everything in between.
            </p>
            <p className="text-[15px] leading-relaxed text-foreground/65">
              We carry thousands of items in-store: latex and foil balloons, custom bouquets, tableware,
              banners, costumes, and seasonal decor. Every custom balloon installation is built by hand
              right here in Brandon — color-matched, precisely inflated, and delivered fresh.
            </p>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           MAIN STORE IMAGE
           ═══════════════════════════════════════════════ */}
        <section>
          <div className="overflow-hidden rounded-[20px] sm:rounded-[28px] ring-1 ring-foreground/10 shadow-pop">
            <img
              src={(storeMainAsset as unknown as { url: string }).url}
              alt="Party Planet Brandon storefront exterior with bright blue and white building and signage"
              className="h-full w-full object-cover"
              loading="eager"
              width={1024}
              height={768}
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           GALLERY
           ═══════════════════════════════════════════════ */}
        <section className="py-14 sm:py-20">
          <div className="mb-6 flex items-end justify-between sm:mb-8">
            <h2
              className="font-display font-light leading-[1.05] tracking-tight"
              style={{ fontSize: "clamp(26px, 4vw, 48px)" }}
            >
              Inside the <span className="italic text-sage">shop.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {GALLERY.map((img) => (
              <div
                key={img.alt}
                className="group overflow-hidden rounded-[16px] sm:rounded-[20px] ring-1 ring-foreground/10 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    loading="lazy"
                    width={1024}
                    height={768}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           MAP
           ═══════════════════════════════════════════════ */}
        <section className="pb-14 sm:pb-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Find us</span>
              <h2
                className="mt-1 font-display font-light leading-[1.05] tracking-tight"
                style={{ fontSize: "clamp(26px, 4vw, 48px)" }}
              >
                Stop by the <span className="italic text-sage">store.</span>
              </h2>
            </div>
            <a
              href={STORE_DIRECTIONS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-background px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <MapPin className="h-3.5 w-3.5" />
              Get directions
            </a>
          </div>
          <div className="overflow-hidden rounded-[20px] sm:rounded-[28px] border border-foreground/10 shadow-sm">
            <StoreMap className="h-[300px] w-full sm:h-[420px]" />
          </div>
          <div className="mt-4 flex items-center gap-2 text-[13px] text-foreground/60">
            <MapPin className="h-3.5 w-3.5 text-sage" />
            {STORE_LOCATION.addressLine1}, {STORE_LOCATION.addressLine2}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           FAQS LINK
           ═══════════════════════════════════════════════ */}
        <section className="pb-14 sm:pb-20">
          <Link
            to="/faqs"
            className="group flex flex-col items-start justify-between gap-5 rounded-[20px] border border-black/[0.06] bg-white p-6 shadow-[0_6px_20px_-18px_rgba(15,23,42,0.5)] transition-all hover:-translate-y-0.5 hover:shadow-card sm:flex-row sm:items-center sm:rounded-[28px] sm:p-8"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-sage-soft px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-sage">
                <HelpCircle className="h-3.5 w-3.5" /> Help center
              </span>
              <h2
                className="mt-3 font-display font-light leading-[1.05] tracking-tight"
                style={{ fontSize: "clamp(24px, 3.6vw, 40px)" }}
              >
                Have <span className="italic text-sage">questions?</span>
              </h2>
              <p className="mt-2 max-w-md text-[14px] leading-relaxed text-foreground/65">
                Orders, balloons, delivery, returns — find quick answers on our FAQ page.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-background transition-transform group-hover:-translate-y-0.5">
              Read FAQs
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </section>

        {/* ═══════════════════════════════════════════════
           MEET THE TEAM
           ═══════════════════════════════════════════════ */}
        <section className="pb-20 sm:pb-28">
          <div className="mb-8 sm:mb-10 text-center">
            <span className="eyebrow">The people behind the balloons</span>
            <h2
              className="mt-3 font-display font-light leading-[1.05] tracking-tight"
              style={{ fontSize: "clamp(26px, 4vw, 48px)" }}
            >
              Meet the <span className="italic text-sage">team.</span>
            </h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 max-w-3xl mx-auto">
            {TEAM.map((member) => (
              <div key={member.name} className="text-center">
                <div className="mx-auto aspect-[3/4] w-full max-w-[320px] overflow-hidden rounded-[20px] ring-1 ring-foreground/10 shadow-card">
                  <img
                    src={member.img}
                    alt={`${member.name} — ${member.role}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    width={768}
                    height={960}
                  />
                </div>
                <h3 className="mt-5 text-[18px] font-semibold text-foreground">{member.name}</h3>
                <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.14em] text-sage">
                  {member.role}
                </p>
                <p className="mt-3 mx-auto max-w-xs text-[14px] leading-relaxed text-foreground/65">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
           CONTACT CARD
           ═══════════════════════════════════════════════ */}
        <section className="pb-20 sm:pb-28">
          <div className="rounded-[20px] sm:rounded-[28px] border border-black/[0.06] bg-[hsl(var(--footer-surface))] p-6 sm:p-10 md:p-12">
            <h2 className="text-center font-display text-2xl font-light tracking-tight text-foreground sm:text-3xl">
              Ready to <span className="italic text-sage">celebrate?</span>
            </h2>
            <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-3">
              <a
                href="tel:8133247325"
                className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-black/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <Phone className="h-5 w-5 text-sage" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-foreground/50">Call</div>
                  <div className="text-sm font-bold text-foreground">(813) 324-7325</div>
                </div>
              </a>
              <Link
                to="/contact"
                className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-black/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <Mail className="h-5 w-5 text-sage" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-foreground/50">Message</div>
                  <div className="text-sm font-bold text-foreground">Contact form</div>
                </div>
              </Link>
              <a
                href={STORE_DIRECTIONS_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-black/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <MapPin className="h-5 w-5 text-sage" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-foreground/50">Visit</div>
                  <div className="text-sm font-bold text-foreground">939 Oakfield Dr, Brandon</div>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
