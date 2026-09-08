import { Link } from "react-router-dom";
import GuideLayout from "@/components/guides/GuideLayout";
import LandingSection from "@/components/landing/LandingSection";
import type { LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "How many balloons do I need for a 10-foot balloon garland?",
    a: "Plan on roughly 90–110 balloons for a full 10-foot organic garland using a mix of 5-inch, 11-inch and a few 16-inch latex balloons. A lighter, more spaced-out garland can look good with about 60.",
  },
  {
    q: "Do I need helium for a balloon arch?",
    a: "No. Almost every arch and garland you see on social media is air-filled and built on a balloon decorating strip, so it holds its shape and costs far less than helium. Helium is only needed for floating arches, which are rare for home parties.",
  },
  {
    q: "How far ahead can I build a balloon garland?",
    a: "Air-filled garlands can be built one to two days ahead if they are kept indoors, out of direct sun and away from heat. In Florida, avoid leaving them in a hot car or garage — the balloons expand and pop.",
  },
  {
    q: "Can Party Planet build the arch for me?",
    a: "Yes. We build custom arches, columns and garlands for events around Brandon and Tampa. Contact the store with your date, colors and the size of the space and we'll quote it.",
  },
];

const ROWS: Array<[string, string, string, string]> = [
  ["6 ft garland", "~35", "~20", "~6"],
  ["8 ft garland", "~50", "~28", "~8"],
  ["10 ft garland", "~60", "~35", "~10"],
  ["12 ft garland", "~75", "~42", "~12"],
  ["Full doorway arch (~16 ft)", "~100", "~55", "~16"],
];

const HowManyBalloonsForAnArch = () => (
  <GuideLayout
    slug="how-many-balloons-for-an-arch"
    heading="How Many Balloons Do You Need for an Arch or Garland?"
    metaTitle="How Many Balloons for a Balloon Arch? Counts by Size | Party Planet Brandon"
    metaDescription="Balloon counts for 6, 8, 10 and 12-foot balloon garlands and doorway arches, by balloon size — plus whether you need helium and how far ahead to build."
    intro={
      <>
        The most common question we get at the counter is simply "how many
        balloons?" Here are the counts we use when we build arches and garlands
        for customers in Brandon and Tampa, so you can buy once instead of
        making a second trip.
      </>
    }
    faqs={FAQS}
  >
    <LandingSection title="Balloon counts by garland length">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-border/60 text-foreground">
              <th className="py-2 pr-3 font-semibold">Size</th>
              <th className="py-2 pr-3 font-semibold">11" latex</th>
              <th className="py-2 pr-3 font-semibold">5" latex</th>
              <th className="py-2 font-semibold">16" latex</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([size, eleven, five, sixteen]) => (
              <tr key={size} className="border-b border-border/40">
                <td className="py-2 pr-3 font-medium text-foreground">{size}</td>
                <td className="py-2 pr-3">{eleven}</td>
                <td className="py-2 pr-3">{five}</td>
                <td className="py-2">{sixteen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Counts assume an "organic" look — clusters of mixed sizes with no gaps.
        Buy about 10% extra: a few always pop while you build.
      </p>
    </LandingSection>

    <LandingSection title="Picking your colors">
      <p>
        Three to four colors reads best: one dominant shade, one accent, one
        neutral (white, sand or chrome) and optionally a metallic. Preview the
        exact inflated shades on our{" "}
        <Link to="/color-chart" className="text-primary underline underline-offset-2">
          balloon color chart
        </Link>{" "}
        before you order — printed colors and inflated latex rarely match.
      </p>
    </LandingSection>

    <LandingSection title="What else you need">
      <ul className="list-disc space-y-2 pl-5">
        <li>Balloon decorating strip (one 16 ft roll per garland)</li>
        <li>Balloon glue dots for the small filler balloons</li>
        <li>A hand or electric air inflator — not helium</li>
        <li>Command hooks or fishing line to hang it</li>
      </ul>
      <p>
        We stock all of it in store.{" "}
        <Link to="/shop/balloons" className="text-primary underline underline-offset-2">
          Shop balloons
        </Link>{" "}
        or read about{" "}
        <Link to="/balloon-decor-arches-columns" className="text-primary underline underline-offset-2">
          arches and columns we build for you
        </Link>
        .
      </p>
    </LandingSection>
  </GuideLayout>
);

export default HowManyBalloonsForAnArch;
