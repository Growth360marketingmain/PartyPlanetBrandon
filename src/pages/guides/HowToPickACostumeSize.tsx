import { Link } from "react-router-dom";
import GuideLayout from "@/components/guides/GuideLayout";
import LandingSection from "@/components/landing/LandingSection";
import type { LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "Do costumes run true to size?",
    a: "Usually not. Costume sizing follows the manufacturer's own chart, not your everyday clothing size, and it varies between brands. Always measure and check the chart for the specific costume.",
  },
  {
    q: "Should I size up in a costume?",
    a: "If you're between sizes, or you'll wear clothes underneath, size up. Costume fabric has little stretch and a tight costume tears at the seams.",
  },
  {
    q: "Can I return a costume that doesn't fit?",
    a: "Costumes, wigs, masks and props are final sale — no returns, refunds or exchanges. That's why we ask everyone to measure before buying.",
  },
  {
    q: "How do I measure a child for a costume?",
    a: "Measure height first, then chest and waist. Children's costumes are sized mainly by height and age range, so height is the number that matters most.",
  },
];

const HowToPickACostumeSize = () => (
  <GuideLayout
    slug="how-to-pick-a-costume-size"
    heading="How to Pick the Right Costume Size"
    metaTitle="Costume Sizing Guide — How to Measure & Choose | Party Planet Brandon"
    metaDescription="Costume sizes don't match everyday clothing sizes. Learn how to measure chest, waist, hips and height, when to size up, and how to read a costume size chart."
    intro={
      <>
        Costume sizing is its own system. A men's large costume is not the same
        as a men's large shirt, and it differs by manufacturer. Five minutes with
        a tape measure saves a ruined party — especially since costumes are
        final sale.
      </>
    }
    faqs={FAQS}
  >
    <LandingSection title="Take four measurements">
      <ul className="list-disc space-y-2 pl-5">
        <li><b>Chest / bust</b> — around the fullest part, tape level under the arms</li>
        <li><b>Waist</b> — around the natural waist, not the beltline</li>
        <li><b>Hips</b> — around the fullest part, feet together</li>
        <li><b>Height</b> — the key measurement for kids' costumes</li>
      </ul>
      <p>Keep the tape snug but not tight, and measure over light clothing.</p>
    </LandingSection>

    <LandingSection title="Then read the chart, not the label">
      <p>
        Match your measurements to the size chart for that costume. If your chest
        and waist land in different sizes, go with the larger one. If you'll wear
        layers, thermals or padding underneath, size up again.
      </p>
      <p>
        Our full{" "}
        <Link to="/size-guide" className="text-primary underline underline-offset-2">
          costume size guide
        </Link>{" "}
        has adult, teen and children's charts, and the same guide is linked on
        every costume page.
      </p>
    </LandingSection>

    <LandingSection title="Common fit surprises">
      <ul className="list-disc space-y-2 pl-5">
        <li>One-size costumes generally fit up to a US 12–14; check the stated range</li>
        <li>Inflatable costumes need room for the fan pack and a battery belt</li>
        <li>Masks with hoods can catch long hair — plan the hairstyle</li>
        <li>Boot covers fit shoe sizes, not costume sizes</li>
      </ul>
      <p>
        Ready to look?{" "}
        <Link to="/shop/costumes" className="text-primary underline underline-offset-2">
          Shop costumes
        </Link>{" "}
        or visit us in Brandon to try sizing questions on us in person.
      </p>
    </LandingSection>
  </GuideLayout>
);

export default HowToPickACostumeSize;
