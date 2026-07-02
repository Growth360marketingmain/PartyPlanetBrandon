import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle, Phone, Mail, MapPin } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StoreMap, { STORE_LOCATION, STORE_DIRECTIONS_URL } from "@/components/StoreMap";

import storeMainImg from "@/assets/about/store-main.jpg";
import gallery1Img from "@/assets/about/store-gallery-1.jpg";
import gallery2Img from "@/assets/about/store-gallery-2.jpg";
import gallery3Img from "@/assets/about/store-gallery-3.jpg";
import team1Img from "@/assets/about/team-1.jpg";
import team2Img from "@/assets/about/team-2.jpg";

const GALLERY = [
  { src: gallery1Img, alt: "Party Planet storefront window display with colorful balloons" },
  { src: gallery2Img, alt: "Hand-crafted balloon bouquet being tied with colorful ribbons" },
  { src: gallery3Img, alt: "Bright aisles filled with party supplies and balloons" },
];

const MINI_FAQS = [
  {
    q: "Where are you located?",
    a: "We're at 939 Oakfield Dr, Brandon, FL 33511 — right in the heart of Tampa Bay.",
  },
  {
    q: "Do you deliver balloons?",
    a: "Yes! We deliver custom balloon bouquets up to 85 miles from our Brandon store. Delivery starts at $40 for addresses within 5 miles.",
  },
  {
    q: "What are your store hours?",
    a: "Monday–Friday 10 AM–7 PM, Saturday 10 AM–6 PM, Sunday 11 AM–4 PM. Holiday hours may vary — call ahead during busy weekends.",
  },
  {
    q: "Do I need to order ahead for custom balloons?",
    a: "For large installations and custom arches, we recommend ordering at least 48 hours in advance. Small bouquets and single balloons can often be done same-day.",
  },
];

const TEAM = [
  {
    name: "Sarah Mitchell",
    role: "Store Manager & Balloon Designer",
    bio: "Sarah has been with Party Planet since 2015. She leads our balloon design team and personally oversees every custom order to make sure it matches your vision perfectly.",
    img: team1Img,
  },
  {
    name: "David Chen",
    role: "Event Specialist & Floor Lead",
    bio: "David knows every inch of our inventory and helps customers find exactly what they need — from the perfect tableware set to a last-minute balloon bouquet.",
    img: team2Img,
  },
];

export default function About() {
  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-background text-foreground selection:bg-sage/20">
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
              src={storeMainImg}
              alt="Inside Party Planet store showing colorful balloon arches and party supplies"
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
           MINI FAQS
           ═══════════════════════════════════════════════ */}
        <section className="pb-14 sm:pb-20">
          <div className="mb-6 flex items-end justify-between sm:mb-8">
            <h2
              className="font-display font-light leading-[1.05] tracking-tight"
              style={{ fontSize: "clamp(26px, 4vw, 48px)" }}
            >
              Quick <span className="italic text-sage">answers.</span>
            </h2>
            <Link
              to="/faqs"
              className="group hidden sm:inline-flex items-center gap-2 text-[13px] font-semibold text-foreground/70 hover:text-foreground"
            >
              All FAQs
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {MINI_FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-[16px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_20px_-18px_rgba(15,23,42,0.5)] sm:p-6"
              >
                <h3 className="text-[15px] font-semibold text-foreground">{faq.q}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-foreground/70">{faq.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 sm:hidden">
            <Link
              to="/faqs"
              className="inline-flex items-center gap-2 text-[13px] font-semibold text-sage hover:underline"
            >
              View all FAQs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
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
