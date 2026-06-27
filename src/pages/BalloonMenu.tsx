import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, Phone, Truck, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type MenuItem = {
  no: number;
  name: string;
  desc: string;
  price: string;
  priceNote?: string;
};
type MenuSection = { heading: string; tagline: string; items: MenuItem[] };

const SECTIONS: MenuSection[] = [
  {
    heading: "Signature Bouquets",
    tagline: "Our most-ordered designs",
    items: [
      { no: 1, name: "Standard Bouquet", desc: '18" printed mylar + 5 12" latex balloons + 1 balloon weight', price: "$16.99" },
      { no: 2, name: "Deluxe Occasion Bouquet", desc: '1 super shape mylar + 8 12" latex balloons + 1 balloon weight', price: "$26.99" },
      { no: 3, name: "Special Occasion Bouquet", desc: '2 super shape mylars + 8 12" latex balloons + 1 balloon weight', price: "$44.99" },
      { no: 4, name: "Picture Balloon Bouquet", desc: '22" photo balloon + 8 12" latex balloons + 1 balloon weight', price: "$50.00" },
      { no: 5, name: "Milestone Bouquet", desc: '2 × 34" number balloons + 8 latex + 2 × 18" mylars', price: "$56.99" },
      { no: 6, name: "Golden Age Bouquet", desc: '2 × 34" number balloons + 4 mylars + 4 Happy Birthday mylars', price: "$59.99" },
    ],
  },
  {
    heading: "Towers, Packages & Centerpieces",
    tagline: "Statement builds for tables and entryways",
    items: [
      { no: 7, name: "Deluxe Mini Tower", desc: '34" number balloon + 2 balloon quads + 12" latex', price: "$55" },
      { no: 8, name: "Deluxe Birthday Package", desc: '1 Airzonz + 55 mylar + 18" mylars', price: "$54.99" },
      { no: 9, name: "Supreme Birthday Package", desc: '1 Airzonz + 55 number balloons + 18" mylar', price: "$59.99" },
      { no: 10, name: "Celebrate Love Bouquet", desc: 'Airzonz + 4 12" latex + bubble + 2 18" heart mylars + weight', price: "$74.99" },
      { no: 11, name: "Deluxe Balloon Centerpiece", desc: "Small phrase or small 18-number centerpiece", price: "$55" },
      { no: 12, name: "Standard Centerpiece", desc: "1 super shape + 2 balloon quads", price: "$35" },
      { no: 13, name: "Balloon Hoop", desc: "Decorative balloon ring", price: "$89.99" },
      { no: 14, name: "Gender Reveal Balloon", desc: '36" tinted pre-filled with confetti latex + quads + weight', price: "from $55" },
    ],
  },
  {
    heading: "Latex Bouquets",
    tagline: "Two prices shown: plain latex / premium latex",
    items: [
      { no: 15, name: "Bouquet A", desc: "3 latex balloons + 1 weight", price: "$7.99 / $9.99", priceNote: "Plain / Premium" },
      { no: 16, name: "Bouquet B", desc: "4 latex balloons + 1 weight", price: "$9.99 / $11.99", priceNote: "Plain / Premium" },
      { no: 17, name: "Bouquet C", desc: "5 latex balloons + 1 weight", price: "$10.99 / $13.99", priceNote: "Plain / Premium" },
      { no: 18, name: "Bouquet D", desc: "6 latex balloons + 1 weight", price: "$13.99 / $16.99", priceNote: "Plain / Premium" },
      { no: 19, name: "Bouquet E", desc: "7 latex balloons + 1 weight", price: "$15.99 / $19.99", priceNote: "Plain / Premium" },
      { no: 20, name: "Bouquet F", desc: "10 latex balloons + 1 weight", price: "$19.99 / $24.99", priceNote: "Plain / Premium" },
      { no: 21, name: "Bouquet G", desc: "11 latex balloons + 1 weight", price: "$20.99 / $26.99", priceNote: "Plain / Premium" },
    ],
  },
  {
    heading: "Deals & Bundles",
    tagline: "Volume value for parties and events",
    items: [
      { no: 22, name: "Standard Half or Dozen Deal", desc: '12 × 12" plain latex OR 6 × 12" plain latex', price: "$8.99 / $14.99", priceNote: "Half / Dozen" },
      { no: 23, name: "Premium Half or Dozen Deal", desc: '12 × 12" premium latex OR 6 × 12" premium latex', price: "$23.99 / $39.99", priceNote: "Half / Dozen" },
      { no: 24, name: "Big Day Latex Bundle", desc: '25 × 12" plain latex + 2 balloon weights', price: "$55" },
      { no: 25, name: "Big Day Mylar Bundle", desc: '25 × 18" mylars (hearts, stars, or rounds) + 2 balloon weights', price: "$87.99" },
    ],
  },
  {
    heading: "Singles",
    tagline: "Add-ons & one-offs",
    items: [
      { no: 26, name: "Single Latex", desc: '1 × 11" latex balloon', price: "$1.99" },
      { no: 27, name: "Solid Mylar Balloon", desc: "1 solid mylar", price: "$3.50" },
    ],
  },
];

const BalloonMenu = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Header />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-header-border/50 bg-sage-soft/40">
      <div className="mx-auto w-full max-w-[1100px] px-4 md:px-6 py-14 md:py-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-foreground/70">
          <ClipboardList className="h-3.5 w-3.5 text-party-green" aria-hidden />
          The Balloon Menu
        </div>
        <h1 className="mt-5 font-display text-4xl md:text-6xl font-semibold leading-[1.05] tracking-tight">
          It's not a party without balloons.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-foreground/70">
          Our full balloon menu — bouquets, towers, centerpieces and bundles, inflated and ready for pickup or local delivery across Tampa Bay.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:8133247325"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden />
            Call to order
          </a>
          <Link
            to="/shop/balloons/bouquets"
            className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground"
          >
            Shop bouquets
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11.5px] text-foreground/60">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-party-green" aria-hidden />
            Add High-Float to extend latex lifespan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-party-green" aria-hidden />
            Ask about balloon delivery
          </span>
        </div>
        <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-foreground/45">
          Prices subject to change based on adjustments
        </p>
      </div>
    </section>

    {/* Menu sections */}
    <section className="mx-auto w-full max-w-[1100px] px-4 md:px-6 py-14 md:py-20 space-y-14 md:space-y-16">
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
              <li key={item.no} className="flex items-baseline gap-4 py-5">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-[11px] font-bold tabular-nums text-foreground/70">
                  {item.no}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-[17px] font-semibold tracking-tight">{item.name}</span>
                    <span aria-hidden className="hidden sm:block flex-1 translate-y-[-3px] border-b border-dotted border-foreground/20" />
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-foreground/65">{item.desc}</p>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-display text-[17px] font-semibold tabular-nums text-party-green whitespace-nowrap">
                    {item.price}
                  </span>
                  {item.priceNote && (
                    <span className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-foreground/45">
                      {item.priceNote}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p className="text-center text-[12.5px] text-foreground/55">
        Custom designs available — <Link to="/contact" className="underline underline-offset-4 hover:text-party-green">request a quote</Link> or call <a href="tel:8133247325" className="underline underline-offset-4 hover:text-party-green">(813) 324-7325</a>.
      </p>
    </section>

    <Footer />
  </div>
);

export default BalloonMenu;