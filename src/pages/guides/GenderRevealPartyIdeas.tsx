import { Link } from "react-router-dom";
import GuideLayout from "@/components/guides/GuideLayout";
import LandingSection from "@/components/landing/LandingSection";
import type { LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "What's the easiest gender reveal to pull off?",
    a: "A giant confetti-filled black balloon. Someone pops it with a pin on camera and the colored confetti falls — no wind problems, no fire risk, and it works indoors.",
  },
  {
    q: "How do I keep the gender a secret from myself?",
    a: "Have the results sent straight to whoever is setting up the reveal, and let them buy or fill the reveal item. In store we're happy to fill a sealed balloon box for a friend or family member.",
  },
  {
    q: "How much lead time do I need?",
    a: "A week is plenty for supplies. If you want a filled reveal balloon or a custom balloon bouquet, order a few days ahead and pick a pickup time so it's ready.",
  },
];

const GenderRevealPartyIdeas = () => (
  <GuideLayout
    slug="gender-reveal-party-ideas"
    heading="Gender Reveal Party Ideas That Actually Work"
    metaTitle="Gender Reveal Party Ideas & Supplies | Party Planet Brandon"
    metaDescription="Gender reveal ideas ranked by how well they photograph — confetti balloons, balloon boxes, cannons and smoke — plus exactly what to buy for each one."
    intro={
      <>
        The best reveals are the ones that read clearly on camera and can't be
        ruined by wind or a nervous helper. Here's what works, in the order we
        recommend it.
      </>
    }
    faqs={FAQS}
  >
    <LandingSection title="1. Confetti reveal balloon">
      <p>
        A 36-inch black latex balloon filled with pink or blue confetti and
        helium. Pop it with a pin and the confetti rains down. Reliable indoors
        and out, and everyone can see it at once.
      </p>
    </LandingSection>

    <LandingSection title="2. Balloon-filled reveal box">
      <p>
        A plain white box holding a cluster of helium balloons in the reveal
        color. Lift the lid and the balloons float up. It gives you the best
        photo of the parents' reaction because the balloons rise slowly.
      </p>
    </LandingSection>

    <LandingSection title="3. Confetti cannons">
      <p>
        Fast, loud and great for a crowd — fire two or four at once. Check the
        wind direction and stand with the sun behind the camera.
      </p>
    </LandingSection>

    <LandingSection title="4. Smoke sticks">
      <p>
        Dramatic outdoors and perfect for photos, but wind-dependent and not for
        indoor use. Have a backup confetti item just in case.
      </p>
    </LandingSection>

    <LandingSection title="What to buy">
      <ul className="list-disc space-y-2 pl-5">
        <li>Your reveal item (balloon, cannons or smoke)</li>
        <li>Pink and blue decorations for the "guess" table</li>
        <li>A neutral balloon garland or bouquet backdrop for photos</li>
        <li>Tableware, cake topper and a guess board</li>
      </ul>
      <p>
        Shop{" "}
        <Link to="/shop/balloons" className="text-primary underline underline-offset-2">
          balloons
        </Link>{" "}
        or have us build a custom{" "}
        <Link to="/balloon-bouquets-tampa" className="text-primary underline underline-offset-2">
          balloon bouquet
        </Link>{" "}
        in your reveal colors.
      </p>
    </LandingSection>
  </GuideLayout>
);

export default GenderRevealPartyIdeas;
