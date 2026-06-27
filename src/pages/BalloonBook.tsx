import { Phone, Truck, MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

import p3 from "@/assets/balloon-book/page_3.jpg.asset.json";
import p4 from "@/assets/balloon-book/page_4.jpg.asset.json";
import p5 from "@/assets/balloon-book/page_5.jpg.asset.json";
import p6 from "@/assets/balloon-book/page_6.jpg.asset.json";
import p7 from "@/assets/balloon-book/page_7.jpg.asset.json";
import p8 from "@/assets/balloon-book/page_8.jpg.asset.json";
import p9 from "@/assets/balloon-book/page_9.jpg.asset.json";
import p10 from "@/assets/balloon-book/page_10.jpg.asset.json";
import p11 from "@/assets/balloon-book/page_11.jpg.asset.json";
import p12 from "@/assets/balloon-book/page_12.jpg.asset.json";
import p13 from "@/assets/balloon-book/page_13.jpg.asset.json";
import p14 from "@/assets/balloon-book/page_14.jpg.asset.json";
import p15 from "@/assets/balloon-book/page_15.jpg.asset.json";
import p16 from "@/assets/balloon-book/page_16.jpg.asset.json";

type Section = {
  n: string;
  eyebrow: string;
  title: string;
  body: string;
  tiers?: { label: string; price: string }[];
  image: { url: string };
  align?: "left" | "right";
};

const SECTIONS: Section[] = [
  {
    n: "01",
    eyebrow: "Centerpieces",
    title: "Balloon Centerpieces",
    body: "Every centerpiece is uniquely crafted with either latex or mylar quads — perfect for tables, gift stations, and welcome displays.",
    tiers: [
      { label: "Latex / Mylar Quad", price: "$60" },
      { label: "Character & Custom", price: "$100" },
    ],
    image: p4,
  },
  {
    n: "02",
    eyebrow: "Arches",
    title: "Balloon Arches",
    body: "Available in a variety of sizes and designs, our arches transform any ordinary party into a spectacular event that leaves a lasting impression.",
    image: p5,
    align: "right",
  },
  {
    n: "03",
    eyebrow: "String of Pearls",
    title: "Elegant Pearl Garlands",
    body: "A refined, stylish balloon design that flows effortlessly through your space — a clean, sophisticated finish that elevates any celebration.",
    tiers: [
      { label: "Single", price: "$100" },
      { label: "Mini Column", price: "$250" },
      { label: "Crossover", price: "$250" },
      { label: "Column", price: "$300" },
    ],
    image: p6,
  },
  {
    n: "04",
    eyebrow: "Letter Arches",
    title: "Custom Letter Arches",
    body: "Spell it out in bold mylar letters wrapped in coordinated latex — perfect for graduations, schools, brands, and big-name moments.",
    tiers: [
      { label: "4–6 Letters", price: "$300" },
      { label: "7–10 Letters", price: "$350" },
      { label: "11+ Letters", price: "$400" },
    ],
    image: p7,
    align: "right",
  },
  {
    n: "05",
    eyebrow: "Quad Arches",
    title: "Heavy-Duty Quad Arches",
    body: "Built with professional-grade frames to stand up to Florida heat, humidity, and light winds — a reliable, stunning centerpiece for outdoor events.",
    tiers: [
      { label: "8 × 8", price: "$300" },
      { label: "8 × 10", price: "$375" },
      { label: "12 × 12", price: "$475" },
    ],
    image: p8,
  },
  {
    n: "06",
    eyebrow: "Columns",
    title: "Balloon Columns",
    body: "Bold, custom, eye-catching — the perfect décor accent for birthdays, graduations, school events, and celebrations of all kinds.",
    tiers: [
      { label: "7 ft — No Topper", price: "$85" },
      { label: "7 ft — Topper", price: "$99" },
      { label: "9 ft — No Topper", price: "$99" },
      { label: "9 ft — Topper", price: "$125" },
    ],
    image: p9,
    align: "right",
  },
  {
    n: "07",
    eyebrow: "Organic Columns",
    title: "Organic Balloon Columns",
    body: "Elevate indoor and outdoor spaces with customized, professional organic columns — built around your colors and theme.",
    tiers: [
      { label: "Starting at", price: "$200" },
    ],
    image: p10,
  },
  {
    n: "08",
    eyebrow: "Organic Garland",
    title: "Organic Garlands",
    body: "Lush, asymmetric garlands designed around your color story — ideal for entryways, photo walls, head tables, and stages.",
    tiers: [{ label: "6 ft — Starting at", price: "$200" }],
    image: p11,
    align: "right",
  },
  {
    n: "09",
    eyebrow: "Frame Garland",
    title: "Framed Garlands",
    body: "The perfect blend of structure and creativity. Thoughtfully designed to frame your event space with elegance, depth, and a luxurious touch.",
    tiers: [{ label: "Starting at", price: "$499" }],
    image: p12,
  },
  {
    n: "10",
    eyebrow: "Balloon Walls",
    title: "Custom Balloon Walls",
    body: "Transform any wall into a stunning focal point. Perfect for photo moments, dessert tables, stages, and special celebrations.",
    tiers: [
      { label: "6 × 8", price: "$1,250" },
      { label: "8 × 10", price: "$1,500" },
    ],
    image: p13,
    align: "right",
  },
  {
    n: "11",
    eyebrow: "Marquees",
    title: "Grand Marquees",
    body: "Our balloon marquees are the perfect way to highlight life's biggest moments — names, numbers, and milestones in jumbo scale.",
    tiers: [{ label: "Starting at", price: "$175" }],
    image: p14,
  },
  {
    n: "12",
    eyebrow: "Easel Signs",
    title: "Easel Sign Garlands",
    body: "A splendid enhancement for any celebration — a charming way to welcome guests at the entrance with a styled balloon accent.",
    tiers: [
      { label: "Cluster Style", price: "$150" },
      { label: "Garland Wrap-Around", price: "$250" },
    ],
    image: p15,
    align: "right",
  },
  {
    n: "13",
    eyebrow: "Hoops",
    title: "Balloon Hoops",
    body: "The perfect blend of structure and style — organic balloon accents on a clean ring create a striking backdrop for photos, dessert tables, and entrances.",
    tiers: [{ label: "Starting at", price: "$90" }],
    image: p16,
  },
];

const PHONE = "(813) 324-7325";

const BalloonBook = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Header />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-stone-200 bg-stone-50">
      <div className="relative mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-[1.05fr_1fr] md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-stone-600">
              The Balloon Book
            </div>
            <h1 className="mt-5 text-[clamp(2.4rem,5.4vw,4rem)] font-black leading-[0.95] tracking-tight text-stone-900">
              Custom Balloon Catalog
            </h1>
            <p className="mt-5 max-w-xl text-base md:text-lg leading-relaxed text-stone-600">
              A look book of what we design and install — centerpieces, arches, columns, walls, marquees, and more. Every build is custom-styled to your colors and theme.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${PHONE.replace(/[^\d]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                <Phone className="h-4 w-4" /> Call to book — {PHONE}
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wide text-stone-700">
                <Truck className="h-4 w-4" /> Delivery from $30
              </span>
            </div>
          </div>
          <div className="relative">
            <img
              src={p3.url}
              alt="Party Planet delivery van with balloon bags"
              className="w-full rounded-2xl border border-stone-200 bg-white object-cover shadow-sm"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    {/* Sections */}
    <main className="mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-20">
      <div className="space-y-20 md:space-y-28">
        {SECTIONS.map((s) => (
          <section
            key={s.n}
            className="grid items-center gap-8 md:gap-12 md:grid-cols-2"
          >
            <div className={s.align === "right" ? "md:order-2" : ""}>
              <img
                src={s.image.url}
                alt={s.title}
                className="w-full rounded-2xl border border-stone-200 bg-white object-cover shadow-sm"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className={s.align === "right" ? "md:order-1" : ""}>
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-stone-500">
                {s.n} · {s.eyebrow}
              </div>
              <h2 className="mt-3 text-3xl md:text-4xl font-black tracking-tight text-stone-900">
                {s.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone-600">
                {s.body}
              </p>
              {s.tiers && (
                <ul className="mt-6 divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
                  {s.tiers.map((t) => (
                    <li
                      key={t.label}
                      className="flex items-center justify-between px-4 py-3 text-sm"
                    >
                      <span className="font-medium text-stone-700">{t.label}</span>
                      <span className="font-bold tracking-tight text-stone-900">
                        {t.price}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>
    </main>

    {/* Closing / contact */}
    <section className="border-t border-stone-200 bg-stone-50">
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-20">
        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-stone-500">
              Delivery Service
            </div>
            <h2 className="mt-3 text-3xl md:text-4xl font-black tracking-tight text-stone-900">
              Fast, reliable, secure delivery.
            </h2>
            <p className="mt-4 max-w-xl text-stone-600">
              Same-day and next-day delivery available. Affordable rates starting at $30. Call us to plan your custom build and lock in your date.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${PHONE.replace(/[^\d]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                <Phone className="h-4 w-4" /> {PHONE}
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wide text-stone-700">
                <MapPin className="h-4 w-4" /> 939 Oakfield Dr, Brandon, FL 33511
              </span>
            </div>
          </div>
          <p className="text-xs text-stone-500">
            Prices shown are starting points and may vary based on size, colors, materials, and on-site requirements. All custom designs are quoted before booking.
          </p>
        </div>
      </div>
    </section>

    <Footer />
  </div>
);

export default BalloonBook;
          <BookOpen className="h-3.5 w-3.5 text-party-green" aria-hidden />
          The Balloon Book
        </div>
        <h1 className="mt-5 max-w-3xl font-display text-4xl md:text-6xl font-semibold leading-[1.05] tracking-tight">
          A studio lookbook of every balloon design we build.
        </h1>
        <p className="mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-white/70">
          Browse signature installations, color stories, and custom builds — the same playbook our designers use when planning your event.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/contact"
            className="group inline-flex items-center gap-2 rounded-full bg-party-green px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_hsl(var(--party-green)/0.6)]"
          >
            Plan with a designer
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="tel:8133247325"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-white/90 transition-colors hover:border-white/40 hover:text-white"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden />
            (813) 324-7325
          </a>
        </div>
      </div>
    </section>

    {/* Chapters */}
    <section className="mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-24">
      <div className="mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.28em] text-party-green">Chapters</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight">
            What we design, build & install
          </h2>
        </div>
        <Sparkles className="hidden md:block h-6 w-6 text-party-green" aria-hidden />
      </div>
      <div className="grid gap-px overflow-hidden rounded-2xl border border-header-border/60 bg-header-border/60 md:grid-cols-2">
        {CHAPTERS.map((c) => (
          <article key={c.n} className="bg-card p-8 md:p-10 transition-colors hover:bg-sage-soft/30">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-[28px] font-semibold text-party-green tabular-nums">{c.n}</span>
              <h3 className="font-display text-[20px] font-semibold tracking-tight">{c.title}</h3>
            </div>
            <p className="mt-3 pl-12 text-[14.5px] leading-relaxed text-foreground/70">{c.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-header-border/60 bg-sage-soft/40 p-8 md:p-10 text-center">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-party-green">Ready to build?</p>
        <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-tight">
          Tell us your colors, theme & venue.
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-foreground/70">
          We'll send back a custom design board and quote within one business day.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5"
        >
          Request a design
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>

    <Footer />
  </div>
);

export default BalloonBook;