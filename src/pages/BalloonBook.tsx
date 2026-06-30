import { useEffect, useMemo, useState } from "react";
import { Phone, Truck, MapPin, Sparkles, X, ArrowRight } from "lucide-react";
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
  accent: string; // tailwind gradient classes
  emoji: string;
  starts?: string;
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
    accent: "from-rose-400 to-orange-300",
    emoji: "🎈",
    starts: "from $60",
  },
  {
    n: "02",
    eyebrow: "Arches",
    title: "Balloon Arches",
    body: "Available in a variety of sizes and designs, our arches transform any ordinary party into a spectacular event that leaves a lasting impression.",
    image: p5,
    align: "right",
    accent: "from-sky-400 to-indigo-400",
    emoji: "🌈",
    starts: "custom quote",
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
    accent: "from-fuchsia-400 to-pink-300",
    emoji: "✨",
    starts: "from $100",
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
    accent: "from-amber-400 to-yellow-300",
    emoji: "🎓",
    starts: "from $300",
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
    accent: "from-emerald-400 to-teal-300",
    emoji: "🏗️",
    starts: "from $300",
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
    accent: "from-violet-400 to-purple-300",
    emoji: "🎉",
    starts: "from $85",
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
    accent: "from-lime-400 to-emerald-300",
    emoji: "🌿",
    starts: "from $200",
  },
  {
    n: "08",
    eyebrow: "Organic Garland",
    title: "Organic Garlands",
    body: "Lush, asymmetric garlands designed around your color story — ideal for entryways, photo walls, head tables, and stages.",
    tiers: [{ label: "6 ft — Starting at", price: "$200" }],
    image: p11,
    align: "right",
    accent: "from-pink-400 to-rose-300",
    emoji: "💐",
    starts: "from $200",
  },
  {
    n: "09",
    eyebrow: "Frame Garland",
    title: "Framed Garlands",
    body: "The perfect blend of structure and creativity. Thoughtfully designed to frame your event space with elegance, depth, and a luxurious touch.",
    tiers: [{ label: "Starting at", price: "$499" }],
    image: p12,
    accent: "from-cyan-400 to-sky-300",
    emoji: "🖼️",
    starts: "from $499",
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
    accent: "from-red-400 to-rose-300",
    emoji: "🧱",
    starts: "from $1,250",
  },
  {
    n: "11",
    eyebrow: "Marquees",
    title: "Grand Marquees",
    body: "Our balloon marquees are the perfect way to highlight life's biggest moments — names, numbers, and milestones in jumbo scale.",
    tiers: [{ label: "Starting at", price: "$175" }],
    image: p14,
    accent: "from-yellow-400 to-amber-300",
    emoji: "🔠",
    starts: "from $175",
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
    accent: "from-teal-400 to-cyan-300",
    emoji: "🪧",
    starts: "from $150",
  },
  {
    n: "13",
    eyebrow: "Hoops",
    title: "Balloon Hoops",
    body: "The perfect blend of structure and style — organic balloon accents on a clean ring create a striking backdrop for photos, dessert tables, and entrances.",
    tiers: [{ label: "Starting at", price: "$90" }],
    image: p16,
    accent: "from-indigo-400 to-violet-300",
    emoji: "⭕",
    starts: "from $90",
  },
];

const PHONE = "(813) 324-7325";

const FILTERS = [
  "All",
  "Centerpieces",
  "Arches",
  "Columns",
  "Garlands",
  "Walls & Marquees",
  "Accents",
];

const filterMap: Record<string, string[]> = {
  Centerpieces: ["Centerpieces"],
  Arches: ["Arches", "Letter Arches", "Quad Arches"],
  Columns: ["Columns", "Organic Columns"],
  Garlands: ["String of Pearls", "Organic Garland", "Frame Garland"],
  "Walls & Marquees": ["Balloon Walls", "Marquees"],
  Accents: ["Easel Signs", "Hoops"],
};

const FLOATERS = [
  { c: "bg-rose-400", l: "8%", t: "12%", d: "0s" },
  { c: "bg-amber-300", l: "18%", t: "62%", d: "1.2s" },
  { c: "bg-sky-400", l: "82%", t: "20%", d: "0.6s" },
  { c: "bg-emerald-400", l: "70%", t: "70%", d: "2s" },
  { c: "bg-fuchsia-400", l: "45%", t: "8%", d: "1.6s" },
  { c: "bg-violet-400", l: "92%", t: "55%", d: "0.9s" },
];

const BalloonBook = () => {
  const [filter, setFilter] = useState<string>("All");
  const [lightbox, setLightbox] = useState<Section | null>(null);

  const visible = useMemo(() => {
    if (filter === "All") return SECTIONS;
    const eyebrows = filterMap[filter] ?? [];
    return SECTIONS.filter((s) => eyebrows.includes(s.eyebrow));
  }, [filter]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLightbox(null);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lightbox]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero — playful with floating confetti balloons */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-br from-rose-50 via-amber-50 to-sky-50">
        {/* Floating balloon dots */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {FLOATERS.map((f, i) => (
            <span
              key={i}
              className={`absolute h-10 w-10 rounded-full opacity-70 blur-[1px] ${f.c} animate-[float_6s_ease-in-out_infinite]`}
              style={{ left: f.l, top: f.t, animationDelay: f.d }}
            />
          ))}
        </div>

        <style>{`
          @keyframes float { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-18px) rotate(3deg); } }
        `}</style>

        <div className="relative mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-24">
          <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-stone-900/10 bg-white/80 backdrop-blur px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-stone-700 shadow-sm">
                <Sparkles className="h-3 w-3 text-amber-500" /> The Balloon Book
              </div>
              <h1 className="mt-5 text-[clamp(2.6rem,6vw,4.5rem)] font-black leading-[0.95] tracking-tight text-stone-900">
                Big balloons.{" "}
                <span className="bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent">
                  Bigger moments.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base md:text-lg leading-relaxed text-stone-600">
                Flip through our look book of custom builds — arches, columns,
                garlands, walls, marquees, and more. Tap any photo to see it up close.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${PHONE.replace(/[^\d]/g, "")}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-stone-900/20 transition hover:-translate-y-0.5 hover:bg-stone-800"
                >
                  <Phone className="h-4 w-4" /> Book your build — {PHONE}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </a>
                <span className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wide text-stone-700">
                  <Truck className="h-4 w-4" /> Delivery from $30
                </span>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-tr from-rose-200 via-amber-200 to-sky-200 blur-2xl opacity-70" />
              <img
                src={p3.url}
                alt="Party Planet delivery van with balloon bags"
                className="w-full rotate-[-1.5deg] rounded-[1.5rem] border border-white/60 bg-white object-cover shadow-2xl shadow-stone-900/10 transition hover:rotate-0"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky filter chips */}
      <div className="sticky top-0 z-30 border-b border-stone-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto flex w-full max-w-[1200px] gap-2 overflow-x-auto px-4 py-3 md:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? "bg-stone-900 text-white shadow-md shadow-stone-900/20"
                    : "border border-stone-200 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-900"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial gallery — large, image-forward layout */}
      <main className="mx-auto w-full max-w-[1400px] px-4 md:px-8 py-12 md:py-20">
        <div className="grid gap-8 md:gap-10 md:grid-cols-2 md:[grid-auto-flow:dense]">
          {visible.map((s, idx) => {
            // First card spans full width as a hero showcase
            const isHero = idx === 0;
            return (
              <article
                key={s.n}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl hover:border-stone-300 ${
                  isHero ? "md:col-span-2" : ""
                }`}
                style={{ animation: `fade-in 0.5s ease-out both`, animationDelay: `${idx * 40}ms` }}
              >
                {/* Colored top accent bar */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${s.accent}`} />

                <div className={isHero ? "grid md:grid-cols-[1.4fr_1fr]" : "flex flex-col"}>
                  {/* Image — much larger, dominant focal point */}
                  <button
                    onClick={() => setLightbox(s)}
                    className={`relative block w-full overflow-hidden bg-stone-100 ${
                      isHero ? "aspect-[4/3] md:aspect-auto md:min-h-[520px]" : "aspect-[4/3]"
                    }`}
                    aria-label={`View ${s.title}`}
                  >
                    <img
                      src={s.image.url}
                      alt={s.title}
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
                      loading={isHero ? "eager" : "lazy"}
                      decoding="async"
                    />
                    {/* Hover hint */}
                    <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-900 opacity-0 shadow-lg transition group-hover:opacity-100">
                      Tap to enlarge
                    </span>
                    {s.starts && (
                      <span
                        className={`absolute left-4 top-4 rounded-full bg-gradient-to-br ${s.accent} px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-stone-900 shadow-lg`}
                      >
                        {s.starts}
                      </span>
                    )}
                  </button>

                  {/* Body */}
                  <div className={`flex flex-1 flex-col p-6 md:p-8 ${isHero ? "md:justify-center" : ""}`}>
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-stone-500">
                      {s.emoji} {s.eyebrow}
                    </div>
                    <h2 className={`mt-2 font-black leading-[1.05] tracking-tight text-stone-900 ${
                      isHero ? "text-3xl md:text-4xl" : "text-2xl"
                    }`}>
                      {s.title}
                    </h2>
                    <p className={`mt-3 leading-relaxed text-stone-600 ${
                      isHero ? "text-base md:text-lg" : "text-[14.5px]"
                    }`}>
                      {s.body}
                    </p>

                    {s.tiers && (
                      <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50/60 p-1.5">
                        <ul className="divide-y divide-stone-200">
                          {s.tiers.map((t) => (
                            <li
                              key={t.label}
                              className="flex items-center justify-between px-3.5 py-2.5"
                            >
                              <span className="text-[13px] font-medium text-stone-700">
                                {t.label}
                              </span>
                              <span className="text-sm font-black tabular-nums text-stone-900">
                                {t.price}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-auto pt-6">
                      <a
                        href={`tel:${PHONE.replace(/[^\d]/g, "")}`}
                        className="group/btn inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-stone-900 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-stone-800"
                      >
                        Book this build
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover/btn:translate-x-0.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Closing CTA */}
      <section className="border-t border-stone-200 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-20">
          <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
                Delivery & Setup
              </div>
              <h2 className="mt-3 text-3xl md:text-5xl font-black tracking-tight">
                Let's make it{" "}
                <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                  unforgettable.
                </span>
              </h2>
              <p className="mt-4 max-w-xl text-stone-300">
                Same-day and next-day delivery available. Affordable rates starting at $30. Call us to plan your custom build and lock in your date.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${PHONE.replace(/[^\d]/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-stone-900 transition hover:-translate-y-0.5"
                >
                  <Phone className="h-4 w-4" /> {PHONE}
                </a>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-stone-200">
                  <MapPin className="h-4 w-4" /> 939 Oakfield Dr, Brandon, FL 33511
                </span>
              </div>
            </div>
            <p className="text-xs text-stone-400">
              Prices shown are starting points and may vary based on size, colors, materials, and on-site requirements. All custom designs are quoted before booking.
            </p>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/85 p-4 backdrop-blur-md animate-fade-in"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-white animate-scale-in"
          >
            <img
              src={lightbox.image.url}
              alt={lightbox.title}
              className="max-h-[80vh] w-full object-contain bg-stone-100"
            />
            <div className="p-6">
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-stone-500">
                {lightbox.emoji} {lightbox.eyebrow}
              </div>
              <h3 className="mt-1 text-2xl font-black text-stone-900">{lightbox.title}</h3>
              <p className="mt-2 text-sm text-stone-600">{lightbox.body}</p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default BalloonBook;