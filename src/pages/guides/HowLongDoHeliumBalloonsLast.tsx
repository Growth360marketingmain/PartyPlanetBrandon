import { Link } from "react-router-dom";
import GuideLayout from "@/components/guides/GuideLayout";
import LandingSection from "@/components/landing/LandingSection";
import type { LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "How long does an 11-inch latex helium balloon float?",
    a: "About 12–24 hours untreated. Treated with Hi-Float, the same balloon usually floats two to five days indoors.",
  },
  {
    q: "How long do foil (mylar) balloons float?",
    a: "Foil balloons typically float several days to two weeks. Large jumbo shapes and number balloons often hold up the longest because they hold more helium relative to their surface.",
  },
  {
    q: "Why do my balloons deflate faster in Florida?",
    a: "Heat expands the helium and humidity plus direct sun break down latex quickly. A balloon left in a hot car for 20 minutes can lose most of its float. Keep balloons indoors and in air conditioning until the party starts.",
  },
  {
    q: "Can I get balloons inflated the day of my party?",
    a: "Yes — same-day helium filling is available in store during opening hours. For big orders, order online first and choose your pickup time at checkout so they're ready when you arrive.",
  },
];

const HowLongDoHeliumBalloonsLast = () => (
  <GuideLayout
    slug="how-long-do-helium-balloons-last"
    heading="How Long Do Helium Balloons Last?"
    metaTitle="How Long Do Helium Balloons Last? Float Times by Type | Party Planet Brandon"
    metaDescription="Realistic helium float times for latex and foil balloons, what Florida heat does to them, and how Hi-Float and timing keep your balloons up through the party."
    intro={
      <>
        Float time depends on the balloon material, its size, and — this matters
        a lot in Tampa Bay — the temperature it sits in. Here's what to expect,
        and when to have your balloons inflated.
      </>
    }
    faqs={FAQS}
  >
    <LandingSection title="Typical float times">
      <ul className="list-disc space-y-2 pl-5">
        <li><b>9" latex</b> — 5–7 hours untreated</li>
        <li><b>11" latex</b> — 12–24 hours untreated, 2–5 days with Hi-Float</li>
        <li><b>16"–18" latex</b> — 1–2 days untreated, up to a week treated</li>
        <li><b>18" foil / mylar</b> — 3–7 days, often longer indoors</li>
        <li><b>Jumbo numbers &amp; shapes</b> — 1–2 weeks</li>
        <li><b>Bubble balloons</b> — up to 4 weeks</li>
      </ul>
    </LandingSection>

    <LandingSection title="What shortens float time">
      <ul className="list-disc space-y-2 pl-5">
        <li>Direct sun and hot cars — the biggest culprit in Florida</li>
        <li>Air conditioning vents blowing directly on the balloons</li>
        <li>Rough ceilings, which abrade and pop floating latex</li>
        <li>Overinflation, which stretches latex thin</li>
      </ul>
    </LandingSection>

    <LandingSection title="When to have them filled">
      <p>
        For latex, same day is best — ideally within a few hours of the party.
        Foil balloons can be filled a day or two ahead. If you're driving more
        than 20 minutes, run the AC and keep the balloons out of the sun.
      </p>
      <p>
        Details on in-store filling, pricing and what we can inflate are on our{" "}
        <Link to="/helium-balloon-filling-brandon" className="text-primary underline underline-offset-2">
          helium balloon filling page
        </Link>
        , or{" "}
        <Link to="/shop/balloons" className="text-primary underline underline-offset-2">
          shop balloons
        </Link>{" "}
        to order ahead.
      </p>
    </LandingSection>
  </GuideLayout>
);

export default HowLongDoHeliumBalloonsLast;
