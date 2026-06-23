import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, Phone } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type MenuItem = { name: string; desc: string; price: string };
type MenuSection = { heading: string; tagline: string; items: MenuItem[] };

const SECTIONS: MenuSection[] = [
  {
    heading: "Bouquets",
    tagline: "Tabletop & handheld",
    items: [
      { name: "Classic Bouquet", desc: "5 latex + 1 mylar, ribbon & weight", price: "$24" },
      { name: "Deluxe Bouquet", desc: "9 latex + 2 mylar, custom palette", price: "$38" },
      { name: "Jumbo Centerpiece", desc: "Mixed shapes, weighted base", price: "$58" },
      { name: "Number / Age Bouquet", desc: "Jumbo number + coordinated cluster", price: "$48" },
    ],
  },
  {
    heading: "Installations",
    tagline: "On-site builds, delivered & installed",
    items: [
      { name: "Organic Garland — 6 ft", desc: "Custom palette, photo-ready", price: "from $185" },
      { name: "Organic Arch — 8 ft", desc: "Free-standing, indoor or outdoor", price: "from $385" },
      { name: "Balloon Wall — 8×8", desc: "Backdrop with optional signage", price: "from $625" },
      { name: "Ceiling Install", desc: "Helium ceiling per 100 sq ft", price: "from $275" },
    ],
  },
  {
    heading: "Singles & Add-Ons",
    tagline: "Pickup-ready, inflated in store",
    items: [
      { name: "Standard Mylar — Inflated", desc: "18\" foil, helium & ribbon", price: "$8.50" },
      { name: "Super Shape — Inflated", desc: "Character & licensed shapes", price: "$14.50" },
      { name: "Jumbo Number — Inflated", desc: "34\" mylar number, weighted", price: "$18" },
      { name: "Latex Bag (50ct)", desc: "Solid color, sold by the bag", price: "$18" },
    ],
  },
];

const BalloonMenu = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Header />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-header-border/50 bg-sage-soft/40">
      <div className="mx-auto w-full max-w-[1100px] px-4 md:px-6 py-16 md:py-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-foreground/70">
          <ClipboardList className="h-3.5 w-3.5 text-party-green" aria-hidden />
          The Balloon Menu
        </div>
        <h1 className="mt-5 font-display text-4xl md:text-6xl font-semibold leading-[1.05] tracking-tight">
          Ready-to-order balloons, bouquets & builds.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-foreground/70">
          A curated price list of our most-ordered designs. Walk-in, call, or order ahead for same-day pickup across Tampa Bay.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:8133247325"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden />
            Order by phone
          </a>
          <Link
            to="/shop/balloons"
            className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground"
          >
            Shop balloons
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>

    {/* Menu sections */}
    <section className="mx-auto w-full max-w-[1100px] px-4 md:px-6 py-16 md:py-20 space-y-16">
      {SECTIONS.map((sec) => (
        <div key={sec.heading}>
          <div className="flex items-end justify-between gap-6 border-b border-header-border/60 pb-4">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.28em] text-party-green">{sec.tagline}</p>
              <h2 className="mt-1 font-display text-2xl md:text-3xl font-semibold tracking-tight">{sec.heading}</h2>
            </div>
          </div>
          <ul className="mt-6 divide-y divide-header-border/50">
            {sec.items.map((item) => (
              <li key={item.name} className="flex items-baseline gap-4 py-5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-[17px] font-semibold tracking-tight">{item.name}</span>
                    <span aria-hidden className="hidden sm:block flex-1 translate-y-[-3px] border-b border-dotted border-foreground/20" />
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-foreground/65">{item.desc}</p>
                </div>
                <span className="font-display text-[17px] font-semibold tabular-nums text-party-green">{item.price}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="text-center text-[12.5px] text-foreground/55">
        Pricing varies by color, size, and customization. Custom designs available — <Link to="/contact" className="underline underline-offset-4 hover:text-party-green">request a quote</Link>.
      </p>
    </section>

    <Footer />
  </div>
);

export default BalloonMenu;