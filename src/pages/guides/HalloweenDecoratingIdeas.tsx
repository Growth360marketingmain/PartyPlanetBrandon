import { Link } from "react-router-dom";
import GuideLayout from "@/components/guides/GuideLayout";
import LandingSection from "@/components/landing/LandingSection";
import type { LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "When should I start decorating for Halloween?",
    a: "Most people put out their yard display in the first week of October. Animatronics and the popular props sell out well before then, so buy in September and store them until you're ready.",
  },
  {
    q: "Do fog machines work outdoors in Florida?",
    a: "Yes, but humidity and breeze move the fog quickly. A low-lying fog chiller and a spot sheltered by shrubs or a porch will hold the effect much longer than an open lawn.",
  },
  {
    q: "How do I keep animatronics safe outside?",
    a: "Keep the motor and power supply out of direct rain, use an outdoor-rated extension cord with a GFCI outlet, and bring them in during storms. Most yard animatronics are weather-resistant, not waterproof.",
  },
];

const HalloweenDecoratingIdeas = () => (
  <GuideLayout
    slug="halloween-decorating-ideas"
    heading="Halloween Decorating Ideas for Your Yard and Porch"
    metaTitle="Halloween Yard Decorating Ideas & Setup Tips | Party Planet Brandon"
    metaDescription="How to lay out a Halloween yard display that reads from the street: animatronics placement, fog, lighting, props and a simple build order from Party Planet Brandon."
    intro={
      <>
        A haunt works when it reads from the sidewalk. That comes down to three
        things: one big focal piece, lighting that shows it off, and depth
        between the street and your door.
      </>
    }
    faqs={FAQS}
  >
    <LandingSection title="Start with one hero piece">
      <p>
        Pick a single animatronic or large prop as the centerpiece and place it
        where headlights and foot traffic hit it first — usually the corner of
        the yard nearest the street, not the front door. Everything else
        supports it.
      </p>
    </LandingSection>

    <LandingSection title="Light it deliberately">
      <ul className="list-disc space-y-2 pl-5">
        <li>Uplight the hero piece from below with a colored spot — purple or green</li>
        <li>Keep the walkway lit for safety; leave the scary areas dim</li>
        <li>Use one strobe at most; more than that just looks busy</li>
        <li>Silhouettes in lit windows add depth for almost nothing</li>
      </ul>
    </LandingSection>

    <LandingSection title="Build depth in layers">
      <p>
        Tombstones and low props at the front, mid-height figures in the middle,
        tall pieces and hanging elements at the back near the house. Cobwebs on
        shrubs and porch rails tie the layers together.
      </p>
    </LandingSection>

    <LandingSection title="Fog, sound and finishing touches">
      <p>
        Run fog in short bursts rather than continuously, put the machine low
        and downwind, and keep a small speaker with ambient sound near the
        walkway instead of one loud speaker.
      </p>
      <p>
        Shop{" "}
        <Link to="/shop/halloween" className="text-primary underline underline-offset-2">
          Halloween decorations and animatronics
        </Link>{" "}
        or see{" "}
        <Link to="/halloween-costumes-tampa" className="text-primary underline underline-offset-2">
          Halloween costumes in Tampa
        </Link>
        . Note that Halloween props, animatronics, fog machines, fog juice and
        fake blood are final sale.
      </p>
    </LandingSection>
  </GuideLayout>
);

export default HalloweenDecoratingIdeas;
