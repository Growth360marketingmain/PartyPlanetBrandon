import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type Finish = "Standard" | "Fashion" | "Pastel" | "Pastel Matte" | "Deluxe" | "Pearl" | "Metallic" | "Chrome" | "Crystal" | "Neon" | "Reflex" | "Silk";
type Swatch = { name: string; hex: string; finish: Finish; brand?: "Sempertex" | "Tuftex" };

const FAMILIES: { family: string; description: string; swatches: Swatch[] }[] = [
  {
    family: "Whites & Neutrals",
    description: "Timeless basics — white through black, plus warm naturals.",
    swatches: [
      { name: "Crystal Clear", hex: "#EDEFEA", finish: "Crystal" },
      { name: "Fashion White", hex: "#F7F4EC", finish: "Fashion" },
      { name: "Pearl White", hex: "#EFE9DA", finish: "Pearl" },
      { name: "Pastel Dusk Cream", hex: "#F1E6D1", finish: "Pastel" },
      { name: "Silk Oyster White", hex: "#E8E2D4", finish: "Silk" },
      { name: "Deluxe Sand", hex: "#E1CDA8", finish: "Deluxe" },
      { name: "Sugar", hex: "#F2EFE8", finish: "Standard" },
      { name: "Fog", hex: "#D6D5CF", finish: "Standard" },
      { name: "Linen", hex: "#EFE7D5", finish: "Standard" },
      { name: "Mauve Nude", hex: "#C9A89E", finish: "Standard" },
      { name: "Cocoa", hex: "#8A6A55", finish: "Standard" },
      { name: "Deluxe Mocha", hex: "#7C5847", finish: "Deluxe" },
      { name: "Deluxe Coffee", hex: "#5C3B2B", finish: "Deluxe" },
      { name: "Deluxe Chocolate", hex: "#3D2418", finish: "Deluxe" },
      { name: "Deluxe Grey", hex: "#7E7E80", finish: "Deluxe" },
      { name: "Deluxe Black", hex: "#141416", finish: "Deluxe" },
    ],
  },
  {
    family: "Pinks & Roses",
    description: "Whisper pastels through vivid fuchsia and magenta.",
    swatches: [
      { name: "Cameo", hex: "#F2D6D2", finish: "Pastel" },
      { name: "Baby Pink", hex: "#F2B8C2", finish: "Pastel" },
      { name: "Shimmering Pink", hex: "#EFAFC0", finish: "Pearl" },
      { name: "Pastel Matte Rosado", hex: "#F0BCC2", finish: "Pastel Matte" },
      { name: "Deluxe Rose", hex: "#E591A7", finish: "Deluxe" },
      { name: "Sally", hex: "#EE6F88", finish: "Standard" },
      { name: "Fashion Bubble Gum", hex: "#F18BB3", finish: "Fashion" },
      { name: "Pixie", hex: "#E14F86", finish: "Standard" },
      { name: "Hot Pink", hex: "#DB2C6F", finish: "Standard" },
      { name: "Metallic Fuchsia", hex: "#C42A77", finish: "Metallic" },
      { name: "Crystal Magenta", hex: "#B41E63", finish: "Crystal" },
      { name: "Deluxe Fuchsia", hex: "#A4185C", finish: "Deluxe" },
      { name: "Coral / Burgundy", hex: "#702438", finish: "Deluxe" },
      { name: "Sangria", hex: "#5A1B2C", finish: "Deluxe" },
      { name: "Reflex Rose", hex: "#D9617B", finish: "Reflex" },
      { name: "Neon Magenta", hex: "#FF2C8E", finish: "Neon" },
    ],
  },
  {
    family: "Reds & Oranges",
    description: "Bold heat — coral, tangerine, classic red and rich rust.",
    swatches: [
      { name: "Pastel Matte Melon", hex: "#F4C1A8", finish: "Pastel Matte" },
      { name: "Deluxe Peach Blush", hex: "#F2A98C", finish: "Deluxe" },
      { name: "Metallic Rose Gold", hex: "#E8A088", finish: "Metallic" },
      { name: "Neon Orange", hex: "#FF6A2C", finish: "Neon" },
      { name: "Fashion Orange", hex: "#EE6624", finish: "Fashion" },
      { name: "Deluxe Sunset Orange", hex: "#D94A1F", finish: "Deluxe" },
      { name: "Burnt Orange", hex: "#B85A2A", finish: "Standard" },
      { name: "Fashion Red", hex: "#D6202B", finish: "Fashion" },
      { name: "Crystal Red", hex: "#C81B25", finish: "Crystal" },
      { name: "Metallic Red", hex: "#B41C26", finish: "Metallic" },
      { name: "Deluxe Imperial Red", hex: "#9A1A22", finish: "Deluxe" },
      { name: "Scarlet", hex: "#7E1B22", finish: "Deluxe" },
      { name: "Deluxe Merlot", hex: "#5C171C", finish: "Deluxe" },
      { name: "Aloha", hex: "#E36A5A", finish: "Standard" },
    ],
  },
  {
    family: "Yellows & Golds",
    description: "Sunlit pastels through metallic gold.",
    swatches: [
      { name: "Pastel Matte Yellow", hex: "#F8ECA6", finish: "Pastel Matte" },
      { name: "Lemonade", hex: "#F5E89A", finish: "Standard" },
      { name: "Neon Yellow", hex: "#F6F032", finish: "Neon" },
      { name: "Crystal Yellow", hex: "#F4D63A", finish: "Crystal" },
      { name: "Fashion Yellow", hex: "#F2C72C", finish: "Fashion" },
      { name: "Deluxe Honey Yellow", hex: "#E0AE2A", finish: "Deluxe" },
      { name: "Goldenrod", hex: "#D49A1F", finish: "Standard" },
      { name: "Mustard", hex: "#B68420", finish: "Standard" },
      { name: "Deluxe Mustard", hex: "#A47020", finish: "Deluxe" },
      { name: "Deluxe Latte", hex: "#A87A4F", finish: "Deluxe" },
      { name: "Metallic Gold", hex: "#C49A3F", finish: "Metallic" },
      { name: "Reflex Gold", hex: "#B88A3A", finish: "Reflex" },
      { name: "Silk Gold Dust", hex: "#D2B074", finish: "Silk" },
      { name: "Reflex Champagne", hex: "#D9C18E", finish: "Reflex" },
    ],
  },
  {
    family: "Greens",
    description: "Mint and sage through jewel-tone emerald and forest.",
    swatches: [
      { name: "Silk Cool Mint", hex: "#C7E2CD", finish: "Silk" },
      { name: "Pastel Matte Green", hex: "#BDDDB6", finish: "Pastel Matte" },
      { name: "Reflex Aurora Green", hex: "#9CCBA4", finish: "Reflex" },
      { name: "Pastel Dusk Green", hex: "#A8C8A4", finish: "Pastel" },
      { name: "Deluxe Eucalyptus", hex: "#8AA88E", finish: "Deluxe" },
      { name: "Lime Green", hex: "#B8DC4A", finish: "Standard" },
      { name: "Neon Green", hex: "#6FE83A", finish: "Neon" },
      { name: "Deluxe Key Lime", hex: "#9DC03A", finish: "Deluxe" },
      { name: "Fashion Green", hex: "#3E9A47", finish: "Fashion" },
      { name: "Metallic Green", hex: "#3A8E48", finish: "Metallic" },
      { name: "Fashion Shamrock", hex: "#2A7B3B", finish: "Fashion" },
      { name: "Deluxe Forest Green", hex: "#1F5532", finish: "Deluxe" },
      { name: "Evergreen", hex: "#284A33", finish: "Standard" },
      { name: "Willow", hex: "#7A8A6E", finish: "Standard" },
    ],
  },
  {
    family: "Blues",
    description: "Coastal pastels through deep midnight navy.",
    swatches: [
      { name: "Empower Mint / Seafoam", hex: "#B8DDD2", finish: "Standard" },
      { name: "Metallic Teal", hex: "#3F9A9A", finish: "Metallic" },
      { name: "Teal", hex: "#1E807A", finish: "Standard" },
      { name: "Deluxe Deep Teal", hex: "#175A66", finish: "Deluxe" },
      { name: "Pastel Matte Blue", hex: "#BCD4E5", finish: "Pastel Matte" },
      { name: "Pearl Azul", hex: "#B6CFE0", finish: "Pearl" },
      { name: "Pastel Dusk Blue", hex: "#A8C5E0", finish: "Pastel" },
      { name: "Baby Blue", hex: "#9CC8E4", finish: "Standard" },
      { name: "Caribbean Blue", hex: "#3FA5C7", finish: "Standard" },
      { name: "Fashion Robin's Egg", hex: "#4FBFD8", finish: "Fashion" },
      { name: "Reflex Galaxy Blue", hex: "#1F4FB0", finish: "Reflex" },
      { name: "Metallic Blue", hex: "#2658A8", finish: "Metallic" },
      { name: "Fashion Royal Blue", hex: "#1E4FA8", finish: "Fashion" },
      { name: "Royalty", hex: "#1A3F94", finish: "Standard" },
      { name: "Crystal Sapphire", hex: "#1E3F7C", finish: "Crystal" },
      { name: "Navy", hex: "#15264A", finish: "Standard" },
      { name: "Metallic Midnight", hex: "#0F1A38", finish: "Metallic" },
      { name: "Silk Arctic Blue", hex: "#A8C9D8", finish: "Silk" },
    ],
  },
  {
    family: "Purples",
    description: "Whisper lilac through deep cocktail purple.",
    swatches: [
      { name: "Blossom", hex: "#D9C2E2", finish: "Standard" },
      { name: "Pastel Matte Lilac", hex: "#D4C4E0", finish: "Pastel Matte" },
      { name: "Pearl Lila", hex: "#C8B6DC", finish: "Pearl" },
      { name: "Pastel Dusk Lavender", hex: "#B59CD0", finish: "Pastel" },
      { name: "Lavender", hex: "#A88AC4", finish: "Standard" },
      { name: "Reflex Violet", hex: "#8A5BB4", finish: "Reflex" },
      { name: "Deluxe Purple Orchid", hex: "#7A3AAE", finish: "Deluxe" },
      { name: "Fashion Violet", hex: "#5E2D94", finish: "Fashion" },
      { name: "Plum Purple", hex: "#4A1F6E", finish: "Standard" },
      { name: "Cocktail Purple", hex: "#36175A", finish: "Standard" },
      { name: "Deluxe Periwinkle", hex: "#7A85C4", finish: "Deluxe" },
    ],
  },
];

const FINISH_FILTERS: ("All" | Finish)[] = [
  "All",
  "Standard",
  "Fashion",
  "Deluxe",
  "Pastel",
  "Pastel Matte",
  "Pearl",
  "Metallic",
  "Crystal",
  "Neon",
  "Reflex",
  "Silk",
];

function swatchBackground(s: Swatch) {
  switch (s.finish) {
    case "Metallic":
      return `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 35%), linear-gradient(140deg, ${s.hex} 0%, #ffffff 50%, ${s.hex} 100%)`;
    case "Chrome":
      return `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 30%), linear-gradient(155deg, ${s.hex} 0%, #f4f4f4 45%, ${s.hex} 100%)`;
    case "Pearl":
      return `radial-gradient(circle at 28% 24%, #ffffff 0%, ${s.hex} 55%, ${s.hex} 100%)`;
    case "Crystal":
      return `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 35%), linear-gradient(160deg, ${s.hex}cc 0%, ${s.hex} 100%)`;
    case "Silk":
      return `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 40%), ${s.hex}`;
    case "Reflex":
      return `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 38%), ${s.hex}`;
    case "Neon":
      return `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 40%), ${s.hex}`;
    case "Pastel":
    case "Pastel Matte":
      return `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 50%), ${s.hex}`;
    default:
      return `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 45%), ${s.hex}`;
  }
}

function Balloon({ s }: { s: Swatch }) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[140px]">
      {/* knot */}
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 bottom-0 h-3 w-2 rounded-b-[3px]"
        style={{ background: s.hex, filter: "brightness(0.78)" }}
      />
      {/* balloon body */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 h-[88%] w-[88%] rounded-full shadow-[inset_-10px_-14px_28px_rgba(0,0,0,0.18),0_18px_30px_-18px_rgba(0,0,0,0.45)]"
        style={{ background: swatchBackground(s) }}
        aria-label={`${s.name} balloon`}
      >
        {/* highlight */}
        <span
          aria-hidden
          className="absolute left-[18%] top-[14%] h-[22%] w-[18%] rounded-full bg-white/55 blur-[2px]"
        />
        <span
          aria-hidden
          className="absolute left-[22%] top-[18%] h-[8%] w-[6%] rounded-full bg-white/85"
        />
      </div>
    </div>
  );
}

const ColorChart = () => {
  const [query, setQuery] = useState("");
  const [finish, setFinish] = useState<(typeof FINISH_FILTERS)[number]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAMILIES.map((g) => ({
      ...g,
      swatches: g.swatches.filter((s) => {
        const matchesQ =
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.finish.toLowerCase().includes(q) ||
          s.hex.toLowerCase().includes(q);
        const matchesF = finish === "All" || s.finish === finish;
        return matchesQ && matchesF;
      }),
    })).filter((g) => g.swatches.length > 0);
  }, [query, finish]);

  const totalShades = FAMILIES.reduce((n, g) => n + g.swatches.length, 0);
  const visibleShades = filtered.reduce((n, g) => n + g.swatches.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 md:px-8">
        {/* Hero */}
        <section className="pt-10 sm:pt-14 md:pt-20 pb-6 md:pb-10">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                <span className="h-px w-8 bg-foreground/40" />
                Latex Color Chart · {totalShades} shades
              </span>
              <h1
                className="mt-4 font-serif italic leading-[0.95] tracking-tight text-foreground"
                style={{ fontSize: "clamp(40px, 8vw, 112px)" }}
              >
                Pick a palette,
                <br />
                <span className="not-italic font-semibold">we'll match it.</span>
              </h1>
            </div>
            <div className="md:col-span-4">
              <p className="text-[15px] sm:text-[16px] leading-relaxed text-muted-foreground">
                Every latex balloon shade we stock — Sempertex and Tuftex — in one reference.
                Use it to plan your event or send us a hex and we'll color-match.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/shop/balloons"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-background transition-transform hover:-translate-y-0.5"
                >
                  Shop Balloons <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:8133247325"
                  className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-foreground hover:text-background"
                >
                  Color Match Help
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky filter bar */}
        <section className="sticky top-[64px] z-20 -mx-4 sm:-mx-6 md:-mx-8 border-y border-foreground/10 bg-background/85 px-4 sm:px-6 md:px-8 py-3 backdrop-blur">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a color, finish or hex…"
                className="h-10 w-full rounded-full border border-foreground/15 bg-card pl-9 pr-4 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
              />
            </div>
            <div className="flex w-full gap-2 overflow-x-auto pb-1 lg:w-auto lg:overflow-visible">
              {FINISH_FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFinish(f)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    finish === f
                      ? "border-foreground bg-foreground text-background"
                      : "border-foreground/15 text-foreground hover:border-foreground/40"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground">
            Showing {visibleShades} of {totalShades} shades
          </p>
        </section>

        <div className="mt-6 rounded-2xl border border-foreground/10 bg-muted/40 p-4 sm:p-5 text-[13px] text-muted-foreground">
          <strong className="text-foreground">Note:</strong> On-screen colors are an
          approximation. Actual balloon shades may vary slightly by brand (Sempertex, Tuftex),
          finish (standard, pearl, metallic, chrome, crystal) and lighting.
        </div>

        {/* Color families */}
        <section className="mt-10 space-y-16 sm:space-y-20 pb-20 md:pb-28">
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-foreground/20 p-12 text-center text-muted-foreground">
              No shades match — try a different search or finish.
            </div>
          )}
          {filtered.map((group) => (
            <div key={group.family}>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-foreground/10 pb-4">
                <div>
                  <h2
                    className="font-serif italic tracking-tight text-foreground"
                    style={{ fontSize: "clamp(26px, 4vw, 44px)" }}
                  >
                    {group.family}
                  </h2>
                  <p className="mt-1 text-[14px] text-muted-foreground">{group.description}</p>
                </div>
                <span className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {group.swatches.length} shades
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {group.swatches.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(s.hex.toUpperCase())}
                    title={`Click to copy ${s.hex.toUpperCase()}`}
                    className="group flex flex-col items-center text-center transition-transform hover:-translate-y-1"
                  >
                    <Balloon s={s} />
                    <p className="mt-3 text-[13px] font-semibold leading-tight text-foreground">
                      {s.name}
                    </p>
                    <p className="mt-0.5 text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                      {s.finish}
                    </p>
                    <p className="mt-1 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                      {s.hex.toUpperCase()}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* CTA */}
        <section className="mb-20 rounded-3xl bg-foreground px-6 py-14 sm:px-10 md:px-16 md:py-20 text-background">
          <div className="grid gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <h2
                className="font-serif italic leading-tight"
                style={{ fontSize: "clamp(28px, 4.5vw, 56px)" }}
              >
                Need an exact match?
              </h2>
              <p className="mt-3 max-w-xl text-[15px] text-background/70">
                Send us a photo or a hex code and we'll source the closest balloon shade for your
                event — pickup or shipped nationwide.
              </p>
            </div>
            <div className="md:col-span-4 flex flex-wrap gap-3 md:justify-end">
              <a
                href="tel:8133247325"
                className="inline-flex items-center gap-2 rounded-full bg-background px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-foreground transition-transform hover:-translate-y-0.5"
              >
                Call (813) 324-7325
              </a>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-background/30 px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-background hover:text-foreground"
              >
                Browse Shop <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ColorChart;