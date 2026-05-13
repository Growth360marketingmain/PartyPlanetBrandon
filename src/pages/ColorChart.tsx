import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type Swatch = { name: string; hex: string; finish?: "Standard" | "Pearl" | "Metallic" | "Chrome" | "Confetti" };

const FAMILIES: { family: string; description: string; swatches: Swatch[] }[] = [
  {
    family: "Whites & Neutrals",
    description: "Timeless basics that pair with every palette.",
    swatches: [
      { name: "White", hex: "#F8F6F1" },
      { name: "Ivory", hex: "#F1E9D8" },
      { name: "Sand", hex: "#D9C9A8" },
      { name: "Latte", hex: "#B79B74" },
      { name: "Stone", hex: "#8A8074" },
      { name: "Onyx", hex: "#15151A" },
      { name: "Pearl White", hex: "#EDE7DA", finish: "Pearl" },
      { name: "Chrome Silver", hex: "#C9CDD2", finish: "Chrome" },
    ],
  },
  {
    family: "Pinks & Roses",
    description: "From whisper pastel to vivid magenta.",
    swatches: [
      { name: "Blush", hex: "#F4D0CC" },
      { name: "Rose Quartz", hex: "#EFB7B7" },
      { name: "Bubblegum", hex: "#F38BB1" },
      { name: "Hot Pink", hex: "#E5407A" },
      { name: "Magenta", hex: "#B82A6A" },
      { name: "Mauve", hex: "#9B6A7C" },
      { name: "Pearl Pink", hex: "#F2C7CE", finish: "Pearl" },
      { name: "Chrome Rose", hex: "#D69BAE", finish: "Chrome" },
    ],
  },
  {
    family: "Reds & Oranges",
    description: "Bold heat for big moments.",
    swatches: [
      { name: "Coral", hex: "#F08C6A" },
      { name: "Tangerine", hex: "#EE7A2D" },
      { name: "Sunset", hex: "#E8552B" },
      { name: "Cherry Red", hex: "#C8242C" },
      { name: "Wine", hex: "#7F1D2A" },
      { name: "Rust", hex: "#A2502B" },
    ],
  },
  {
    family: "Yellows & Golds",
    description: "Sunlit and celebratory.",
    swatches: [
      { name: "Buttercream", hex: "#F7E6A2" },
      { name: "Lemon", hex: "#F4D24A" },
      { name: "Sunflower", hex: "#EFB800" },
      { name: "Honey", hex: "#C8902B" },
      { name: "Pearl Gold", hex: "#E2C77A", finish: "Pearl" },
      { name: "Chrome Gold", hex: "#C9A24C", finish: "Chrome" },
    ],
  },
  {
    family: "Greens",
    description: "Sage to jewel-tone emerald.",
    swatches: [
      { name: "Mint", hex: "#C7E5CC" },
      { name: "Sage", hex: "#A8BFA0" },
      { name: "Eucalyptus", hex: "#7FA487" },
      { name: "Kelly Green", hex: "#2E8B3D" },
      { name: "Forest", hex: "#1F5132" },
      { name: "Olive", hex: "#7C7B36" },
      { name: "Chrome Green", hex: "#7FA88A", finish: "Chrome" },
    ],
  },
  {
    family: "Blues",
    description: "Coastal pastels through deep navy.",
    swatches: [
      { name: "Powder Blue", hex: "#CFE2EE" },
      { name: "Sky", hex: "#9EC8E2" },
      { name: "Caribbean", hex: "#3FA5C7" },
      { name: "Royal Blue", hex: "#1E4FA8" },
      { name: "Navy", hex: "#162447" },
      { name: "Teal", hex: "#1F8079" },
      { name: "Pearl Blue", hex: "#B7CFE0", finish: "Pearl" },
      { name: "Chrome Blue", hex: "#7FA0C2", finish: "Chrome" },
    ],
  },
  {
    family: "Purples",
    description: "Soft lilac to rich plum.",
    swatches: [
      { name: "Lilac", hex: "#D9C7E5" },
      { name: "Lavender", hex: "#B59CD0" },
      { name: "Violet", hex: "#7E4FB0" },
      { name: "Plum", hex: "#4F2A66" },
      { name: "Chrome Purple", hex: "#A48BC2", finish: "Chrome" },
    ],
  },
  {
    family: "Metallics & Specialty",
    description: "Foils, chrome and confetti finishes.",
    swatches: [
      { name: "Metallic Silver", hex: "#B8BCC2", finish: "Metallic" },
      { name: "Metallic Gold", hex: "#C8A24C", finish: "Metallic" },
      { name: "Metallic Rose Gold", hex: "#D9A28E", finish: "Metallic" },
      { name: "Confetti Multi", hex: "#E8E2D5", finish: "Confetti" },
      { name: "Chrome Black", hex: "#2A2A30", finish: "Chrome" },
    ],
  },
];

const ColorChart = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 md:px-8">
        {/* Hero */}
        <section className="pt-10 sm:pt-14 md:pt-20 pb-8 md:pb-12">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                <span className="h-px w-8 bg-foreground/40" />
                Color Chart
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
                Every shade we stock — latex, mylar and chrome — in one reference. Use it to plan
                your event or send us swatches to color-match.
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

          <div className="mt-8 rounded-2xl border border-foreground/10 bg-muted/40 p-4 sm:p-5 text-[13px] text-muted-foreground">
            <strong className="text-foreground">Note:</strong> On-screen colors are an
            approximation. Actual balloon shades may vary slightly by brand, finish (standard,
            pearl, metallic, chrome) and lighting.
          </div>
        </section>

        {/* Color families */}
        <section className="space-y-14 sm:space-y-20 pb-20 md:pb-28">
          {FAMILIES.map((group) => (
            <div key={group.family}>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-foreground/10 pb-4">
                <div>
                  <h2
                    className="font-semibold tracking-tight text-foreground"
                    style={{ fontSize: "clamp(24px, 3.5vw, 38px)" }}
                  >
                    {group.family}
                  </h2>
                  <p className="mt-1 text-[14px] text-muted-foreground">{group.description}</p>
                </div>
                <span className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {group.swatches.length} shades
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {group.swatches.map((s) => (
                  <div
                    key={s.name}
                    className="group overflow-hidden rounded-xl border border-foreground/10 bg-card transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.35)]"
                  >
                    <div
                      className="aspect-square w-full"
                      style={{
                        background:
                          s.finish === "Chrome" || s.finish === "Metallic"
                            ? `linear-gradient(135deg, ${s.hex} 0%, #ffffff 45%, ${s.hex} 100%)`
                            : s.finish === "Pearl"
                            ? `radial-gradient(circle at 30% 25%, #ffffff 0%, ${s.hex} 60%)`
                            : s.hex,
                      }}
                      aria-label={`${s.name} swatch`}
                    />
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-foreground">
                          {s.name}
                        </p>
                        <p className="truncate text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                          {s.finish ?? "Standard"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                        {s.hex.toUpperCase()}
                      </span>
                    </div>
                  </div>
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