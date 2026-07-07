import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";

const HowToMakeBalloonBouquets = () => {
  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Make a Balloon Bouquet",
    description:
      "Step-by-step DIY guide to building a professional-looking latex and foil balloon bouquet at home, from choosing sizes and colors to weighting, tying, and delivering the finished arrangement.",
    totalTime: "PT30M",
    supply: [
      { "@type": "HowToSupply", name: "11-inch latex balloons" },
      { "@type": "HowToSupply", name: "18-inch foil/mylar balloon (centerpiece)" },
      { "@type": "HowToSupply", name: "Balloon ribbon or curling ribbon" },
      { "@type": "HowToSupply", name: "Balloon weight" },
      { "@type": "HowToSupply", name: "Hi-Float (optional, for float time)" },
    ],
    tool: [
      { "@type": "HowToTool", name: "Helium tank" },
      { "@type": "HowToTool", name: "Balloon tying tool (optional)" },
      { "@type": "HowToTool", name: "Scissors" },
    ],
    step: [
      { "@type": "HowToStep", name: "Pick a color palette", text: "Choose 2–4 colors that match the party theme. Use our color chart to preview shades before you buy." },
      { "@type": "HowToStep", name: "Choose your centerpiece", text: "Pick one 18-inch foil balloon as the focal point (a number, letter, character, or theme shape)." },
      { "@type": "HowToStep", name: "Inflate the latex balloons", text: "Fill 6–12 latex balloons with helium. Treat with Hi-Float first if you need more than one day of float time." },
      { "@type": "HowToStep", name: "Cut ribbons to varying lengths", text: "Cut ribbons so the tallest balloon reaches ~36–42 inches and shorter ones stagger down by 2–3 inches for depth." },
      { "@type": "HowToStep", name: "Tie and gather", text: "Tie each balloon to its ribbon, then gather the ribbons in one hand with the tallest in the middle." },
      { "@type": "HowToStep", name: "Attach to a weight", text: "Tie the gathered ribbons to a balloon weight so the bouquet stands upright and stays put in a car or on a table." },
      { "@type": "HowToStep", name: "Fluff and deliver", text: "Fan the balloons out for a full, rounded shape. For local delivery, transport in an SUV or hatchback with the AC on low." },
    ],
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-background">
      <SEO
        title="How to Make a Balloon Bouquet — DIY Guide | Party Planet Brandon"
        description="Step-by-step DIY guide to making a professional balloon bouquet at home: sizes, colors, helium, ribbon lengths, and weighting tips from Party Planet Brandon."
        jsonLd={howToJsonLd}
      />
      <Header />
      <main>
        <article className="mx-auto w-full max-w-[820px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Guides", href: "/guides/how-to-make-balloon-bouquets" },
              { label: "How to Make a Balloon Bouquet" },
            ]}
          />

          <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
            How to Make a Balloon Bouquet: A Step-by-Step DIY Guide
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">
            A well-built balloon bouquet is the fastest way to turn any room into
            a party. This guide walks you through choosing sizes and colors,
            inflating and tying, and finishing a bouquet that looks like it came
            straight out of a professional balloon shop — because at{" "}
            <Link to="/" className="text-primary underline underline-offset-2">Party Planet Brandon</Link>,
            that's exactly what we build every day for customers around Tampa Bay.
          </p>

          <Section title="What you'll need">
            <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-foreground/80">
              <li>
                6–12 <Link to="/shop/latex-balloons" className="text-primary underline underline-offset-2">11-inch latex balloons</Link> in your palette
              </li>
              <li>
                1 <Link to="/shop/mylar-balloons" className="text-primary underline underline-offset-2">18-inch foil/mylar balloon</Link> as the centerpiece
              </li>
              <li>Balloon ribbon or curling ribbon</li>
              <li>A balloon weight (foil, sand, or clip-on)</li>
              <li>A helium tank (or bring your balloons in — we inflate in-store)</li>
              <li>
                Optional: Hi-Float, so latex balloons float 2–4× longer. See our{" "}
                <Link to="/faqs" className="text-primary underline underline-offset-2">FAQs</Link>{" "}
                for how long balloons stay up.
              </li>
            </ul>
          </Section>

          <Section title="Step 1 — Pick your palette">
            <p>
              Great bouquets start with 2–4 colors that repeat. A common formula
              is <b>one accent + two brand colors + white or metallic</b>. Not
              sure what a shade looks like inflated? Preview every color on our{" "}
              <Link to="/color-chart" className="text-primary underline underline-offset-2">color chart</Link>{" "}
              before you buy.
            </p>
          </Section>

          <Section title="Step 2 — Choose a centerpiece">
            <p>
              The centerpiece is the tallest balloon and the one that carries the
              message: a number for a birthday, a letter, a character, or a
              themed shape. Foil (mylar) balloons hold their shape better than
              latex and photograph beautifully. Browse hundreds of themed
              options in our{" "}
              <Link to="/shop/mylar-balloons" className="text-primary underline underline-offset-2">mylar balloon shop</Link>.
            </p>
          </Section>

          <Section title="Step 3 — Inflate">
            <p>
              Fill each latex balloon until it's just barely pear-shaped, not
              perfectly round — overfilling causes them to pop or deflate
              quickly. If you need more than a day of float time, dip the neck
              in Hi-Float before inflating.
            </p>
            <p className="mt-2">
              No helium tank? Bring your balloons to our store at 939 Oakfield
              Dr in Brandon and we'll inflate them for you (see inflation fees
              on any foil balloon product page).
            </p>
          </Section>

          <Section title="Step 4 — Ribbon lengths">
            <p>
              Stagger your ribbon lengths so the bouquet has depth. A classic
              layout:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Centerpiece foil: ~42 inches</li>
              <li>Inner ring of latex (3–4 balloons): ~36 inches</li>
              <li>Outer ring of latex (4–8 balloons): ~30 inches</li>
            </ul>
          </Section>

          <Section title="Step 5 — Tie, gather, and weight">
            <p>
              Tie each ribbon tight against the neck of its balloon. Gather all
              the ribbons in one hand with the centerpiece in the middle and
              the outer balloons fanning outward. Tie the whole gathered
              bundle to a balloon weight — this keeps the bouquet upright in a
              car, on a table, or on a doorstep.
            </p>
          </Section>

          <Section title="Step 6 — Fluff and deliver">
            <p>
              Spread the balloons around the centerpiece so the shape looks
              full from every angle. Transporting? Load the bouquet upright in
              an SUV or hatchback, run the AC on low, and avoid leaving them
              in a hot car — heat expands helium and pops latex.
            </p>
          </Section>

          <Section title="Skip the DIY — we build custom bouquets daily">
            <p>
              If you'd rather have us build it, check out{" "}
              <Link to="/balloon-book" className="text-primary underline underline-offset-2">The Balloon Book</Link>{" "}
              for our current designs, or browse our{" "}
              <Link to="/balloon-menu" className="text-primary underline underline-offset-2">balloon menu</Link>{" "}
              for standard bouquet packages. Need help with sizing, colors, or
              a same-day pickup? <Link to="/contact" className="text-primary underline underline-offset-2">Contact us</Link>{" "}
              — we're always happy to plan a bouquet with you.
            </p>
          </Section>

          <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">
              Related reading
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-foreground/80">
              <li>
                <Link to="/color-chart" className="text-primary underline underline-offset-2">Balloon color chart</Link> — see every shade before you buy
              </li>
              <li>
                <Link to="/delivery" className="text-primary underline underline-offset-2">Delivery &amp; local pickup</Link> — rates and zones around Brandon, FL
              </li>
              <li>
                <Link to="/faqs" className="text-primary underline underline-offset-2">FAQs</Link> — float time, Hi-Float, and care tips
              </li>
              <li>
                <Link to="/balloon-book" className="text-primary underline underline-offset-2">The Balloon Book</Link> — inspiration from real customer builds
              </li>
            </ul>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-8">
    <h2 className="text-[22px] sm:text-[24px] font-bold text-foreground">{title}</h2>
    <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-foreground/80">
      {children}
    </div>
  </section>
);

export default HowToMakeBalloonBouquets;