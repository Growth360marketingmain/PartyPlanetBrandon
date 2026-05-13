import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type Brand = "Sempertex" | "Tuftex";
type Finish =
  | "Standard"
  | "Fashion"
  | "Pastel"
  | "Pastel Matte"
  | "Deluxe"
  | "Pearl"
  | "Metallic"
  | "Chrome"
  | "Crystal"
  | "Neon"
  | "Reflex"
  | "Silk";

type Swatch = { name: string; hex: string; finish: Finish; brand?: Brand };
type DisplaySwatch = Swatch & { brand: Brand };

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

const BRAND_FILTERS: ("All" | Brand)[] = ["All", "Sempertex", "Tuftex"];
const BRAND_ORDER: Brand[] = ["Sempertex", "Tuftex"];

const TUFTEX_NAMES = new Set([
  "Sugar",
  "Fog",
  "Linen",
  "Mauve Nude",
  "Cocoa",
  "Cameo",
  "Baby Pink",
  "Sally",
  "Pixie",
  "Hot Pink",
  "Sangria",
  "Burnt Orange",
  "Aloha",
  "Lemonade",
  "Goldenrod",
  "Mustard",
  "Lime Green",
  "Evergreen",
  "Willow",
  "Empower Mint / Seafoam",
  "Teal",
  "Baby Blue",
  "Caribbean Blue",
  "Royalty",
  "Navy",
  "Blossom",
  "Lavender",
  "Plum Purple",
  "Cocktail Purple",
]);

function resolveBrand(swatch: Swatch): Brand {
  if (swatch.brand) return swatch.brand;
  return TUFTEX_NAMES.has(swatch.name) ? "Tuftex" : "Sempertex";
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : normalized;
  const int = Number.parseInt(full, 16);

  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function mixHex(source: string, target: string, amount: number) {
  const a = hexToRgb(source);
  const b = hexToRgb(target);
  const blend = (start: number, end: number) => Math.round(start + (end - start) * amount);

  return `rgb(${blend(a.r, b.r)}, ${blend(a.g, b.g)}, ${blend(a.b, b.b)})`;
}

function withAlpha(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getBalloonPalette(swatch: DisplaySwatch) {
  const isSoft = swatch.finish === "Pastel" || swatch.finish === "Pastel Matte";
  const isReflective =
    swatch.finish === "Pearl" ||
    swatch.finish === "Metallic" ||
    swatch.finish === "Chrome" ||
    swatch.finish === "Reflex" ||
    swatch.finish === "Silk";

  return {
    top: mixHex(swatch.hex, "#ffffff", isSoft ? 0.36 : isReflective ? 0.44 : 0.24),
    mid: mixHex(swatch.hex, "#ffffff", swatch.finish === "Crystal" ? 0.08 : 0.02),
    bottom: mixHex(swatch.hex, "#000000", isReflective ? 0.18 : 0.26),
    outline: withAlpha(mixHex(swatch.hex, "#000000", 0.3), 0.35),
    shine: swatch.finish === "Crystal" ? withAlpha("#ffffff", 0.82) : withAlpha("#ffffff", 0.65),
    opacity: swatch.finish === "Crystal" ? 0.8 : 1,
    string: withAlpha(mixHex(swatch.hex, "#000000", 0.5), 0.28),
  };
}

function brandChipClasses(brand: Brand) {
  return brand === "Sempertex"
    ? "border-primary/20 bg-primary/10 text-primary"
    : "border-foreground/10 bg-secondary text-secondary-foreground";
}

function Balloon({ swatch }: { swatch: DisplaySwatch }) {
  const palette = getBalloonPalette(swatch);
  const slug = `${swatch.brand}-${swatch.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const gradientId = `${slug}-gradient`;

  return (
    <div className="mx-auto w-full max-w-[120px] sm:max-w-[132px]">
      <svg viewBox="0 0 120 166" className="h-auto w-full overflow-visible" aria-label={`${swatch.name} balloon`}>
        <defs>
          <radialGradient id={gradientId} cx="32%" cy="24%" r="74%">
            <stop offset="0%" stopColor={palette.top} stopOpacity={palette.opacity} />
            <stop offset="48%" stopColor={palette.mid} stopOpacity={palette.opacity} />
            <stop offset="100%" stopColor={palette.bottom} stopOpacity={palette.opacity} />
          </radialGradient>
        </defs>

        <path
          d="M60 8C30 8 11 32 11 64c0 30 16 53 39 70l-3 11c-1 2 0 4 2 5l11-6 11 6c2-1 3-3 2-5l-3-11c23-17 39-40 39-70C109 32 90 8 60 8Z"
          fill={`url(#${gradientId})`}
          stroke={palette.outline}
          strokeWidth="1.2"
          style={{ filter: "drop-shadow(0 16px 16px rgba(0,0,0,0.12))" }}
        />
        <path d="M54 134 60 147 66 134Z" fill={mixHex(swatch.hex, "#000000", 0.18)} opacity="0.9" />
        <path d="M60 146v14" stroke={palette.string} strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="42" cy="41" rx="11" ry="20" fill={palette.shine} transform="rotate(18 42 41)" />
        <ellipse cx="50" cy="34" rx="4.5" ry="7.5" fill={withAlpha("#ffffff", 0.88)} transform="rotate(18 50 34)" />
      </svg>
    </div>
  );
}

const ColorChart = () => {
  const [query, setQuery] = useState("");
  const [finish, setFinish] = useState<(typeof FINISH_FILTERS)[number]>("All");
  const [brandFilter, setBrandFilter] = useState<(typeof BRAND_FILTERS)[number]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return FAMILIES.map((group) => {
      const swatches = group.swatches
        .map((swatch) => ({ ...swatch, brand: resolveBrand(swatch) }))
        .filter((swatch): swatch is DisplaySwatch => {
          const matchesQuery =
            !q ||
            swatch.name.toLowerCase().includes(q) ||
            swatch.finish.toLowerCase().includes(q) ||
            swatch.brand.toLowerCase().includes(q) ||
            swatch.hex.toLowerCase().includes(q);
          const matchesFinish = finish === "All" || swatch.finish === finish;
          const matchesBrand = brandFilter === "All" || swatch.brand === brandFilter;

          return matchesQuery && matchesFinish && matchesBrand;
        });

      const byBrand = BRAND_ORDER.map((brand) => ({
        brand,
        swatches: swatches.filter((swatch) => swatch.brand === brand),
      })).filter((section) => section.swatches.length > 0);

      return {
        ...group,
        swatches,
        byBrand,
      };
    }).filter((group) => group.swatches.length > 0);
  }, [brandFilter, finish, query]);

  const totalShades = FAMILIES.reduce((count, group) => count + group.swatches.length, 0);
  const visibleShades = filtered.reduce((count, group) => count + group.swatches.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden pb-8 pt-10 sm:pb-12 sm:pt-16 md:pt-20">
          {/* Floating confetti / balloon dots — playful but subtle */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute left-[6%] top-[18%] h-3 w-3 rounded-full bg-[#ff5b8a]" />
            <div className="absolute left-[14%] top-[62%] h-2 w-2 rounded-full bg-[#ffd23f]" />
            <div className="absolute right-[10%] top-[12%] h-4 w-4 rounded-full bg-[#3ec9ff]" />
            <div className="absolute right-[22%] top-[70%] h-2.5 w-2.5 rounded-full bg-[#7ed957]" />
            <div className="absolute right-[4%] top-[48%] h-3 w-3 rounded-full bg-[#b07cff]" />
            <div className="absolute left-[42%] top-[8%] h-1.5 w-1.5 rounded-full bg-[#ff8a3d]" />
          </div>

          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
              <span className="h-2 w-2 rounded-full bg-[#ff5b8a]" />
              Latex color chart
              <span className="h-2 w-2 rounded-full bg-[#3ec9ff]" />
            </span>
            <h1
              className="mt-5 font-serif italic leading-[0.95] tracking-tight text-foreground"
              style={{ fontSize: "clamp(40px, 7vw, 84px)" }}
            >
              Pick your <span className="text-[#ff5b8a]">party</span> palette.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-muted-foreground sm:text-[16px]">
              Every latex shade we carry, organized by brand. Tap any color to copy the hex —
              perfect for matching themes, planning events, or just dreaming up something fun.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="text-base font-bold text-foreground">{totalShades}</span> shades
              </span>
              <span className="h-3 w-px bg-foreground/20" />
              <span className="inline-flex items-center gap-2">
                <span className="text-base font-bold text-foreground">2</span> brands
              </span>
              <span className="h-3 w-px bg-foreground/20" />
              <span className="inline-flex items-center gap-2">Tap to copy hex</span>
            </div>
          </div>
        </section>

        <section className="border-y border-foreground/10 py-4 sm:py-5">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-center">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a shade, brand, finish, or hex"
                className="h-11 w-full rounded-full border border-foreground/15 bg-card pl-10 pr-4 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-foreground/35 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {BRAND_FILTERS.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setBrandFilter(brand)}
                  className={`rounded-full border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    brandFilter === brand
                      ? brand === "Sempertex"
                        ? "border-primary bg-primary text-primary-foreground"
                        : brand === "Tuftex"
                          ? "border-foreground bg-foreground text-background"
                          : "border-foreground bg-foreground text-background"
                      : "border-foreground/15 bg-background text-foreground hover:border-foreground/35"
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-3 rounded-full border border-foreground/15 bg-card px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Finish
              <select
                value={finish}
                onChange={(event) => setFinish(event.target.value as (typeof FINISH_FILTERS)[number])}
                className="bg-transparent text-[13px] font-semibold uppercase tracking-[0.12em] text-foreground focus:outline-none"
              >
                {FINISH_FILTERS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
            <p>
              Showing {visibleShades} of {totalShades} shades
            </p>
            <p>Brand is shown at the top of each comparison column</p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-foreground/10 bg-muted/35 p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <p className="text-[13px] leading-6 text-muted-foreground">
              <strong className="text-foreground">Note:</strong> On-screen colors are approximate.
              Actual balloon shades can vary slightly by brand, finish, and lighting.
            </p>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Tap any shade card to copy its hex
            </p>
          </div>
        </section>

        <section className="pb-20 pt-8 sm:pb-24 sm:pt-10">
          <div className="space-y-12 sm:space-y-14">
            {filtered.length === 0 && (
              <div className="rounded-2xl border border-dashed border-foreground/20 p-12 text-center text-muted-foreground">
                No shades match that search. Try another family, brand, finish, or hex.
              </div>
            )}

            {filtered.map((group) => (
              <section key={group.family} className="space-y-5">
                <div className="flex flex-col gap-2 border-b border-foreground/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2
                      className="font-serif italic tracking-tight text-foreground"
                      style={{ fontSize: "clamp(26px, 3.2vw, 40px)" }}
                    >
                      {group.family}
                    </h2>
                    <p className="mt-1 text-[14px] leading-6 text-muted-foreground">{group.description}</p>
                  </div>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {group.swatches.length} shades
                  </span>
                </div>

                <div className={`grid gap-5 ${group.byBrand.length > 1 ? "xl:grid-cols-2" : "grid-cols-1"}`}>
                  {group.byBrand.map((section) => (
                    <div
                      key={`${group.family}-${section.brand}`}
                      className="rounded-2xl border border-foreground/10 bg-card/55 p-4 sm:p-5"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${brandChipClasses(section.brand)}`}
                        >
                          {section.brand}
                        </span>
                        <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          {section.swatches.length} shades
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {section.swatches.map((swatch) => (
                          <button
                            key={`${section.brand}-${swatch.name}`}
                            type="button"
                            onClick={() => navigator.clipboard?.writeText(swatch.hex.toUpperCase())}
                            title={`Copy ${swatch.hex.toUpperCase()}`}
                            className="group flex min-h-[272px] flex-col rounded-xl border border-foreground/10 bg-background px-4 py-4 text-center transition-colors hover:border-foreground/25"
                          >
                            <div className="flex items-center justify-center">
                              <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                {swatch.finish}
                              </span>
                            </div>

                            <div className="mt-4 flex flex-1 items-center justify-center">
                              <Balloon swatch={swatch} />
                            </div>

                            <div className="mt-3 border-t border-foreground/8 pt-3">
                              <p className="text-[13px] font-semibold leading-tight text-foreground">{swatch.name}</p>
                              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                                {swatch.hex.toUpperCase()}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>

        <section className="mb-20 rounded-3xl border border-foreground/10 bg-foreground px-6 py-12 text-background sm:px-10 md:px-14">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div>
              <h2 className="font-serif italic text-[clamp(28px,4vw,52px)] leading-tight">
                Need help choosing the closest match?
              </h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-7 text-background/72">
                Send us a photo, invitation, or reference color and we’ll recommend the closest in-stock
                latex shades for your setup.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 md:justify-end">
              <a
                href="tel:8133247325"
                className="inline-flex items-center gap-2 rounded-full bg-background px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-foreground transition-transform hover:-translate-y-0.5"
              >
                Call (813) 324-7325
              </a>
              <Link
                to="/shop/balloons"
                className="inline-flex items-center gap-2 rounded-full border border-background/25 px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-background hover:text-foreground"
              >
                Shop balloons <ArrowRight className="h-4 w-4" />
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
