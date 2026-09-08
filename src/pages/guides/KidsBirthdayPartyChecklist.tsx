import { Link } from "react-router-dom";
import GuideLayout from "@/components/guides/GuideLayout";
import LandingSection from "@/components/landing/LandingSection";
import type { LandingFaqItem } from "@/components/landing/LandingFaq";

const FAQS: LandingFaqItem[] = [
  {
    q: "How far ahead should I plan a kids' birthday party?",
    a: "Three to four weeks is comfortable: book the venue and send invites at three weeks, order themed supplies and balloons two weeks out, and pick everything up the day before or the morning of.",
  },
  {
    q: "How many favors and plates should I buy?",
    a: "Buy for the number of invited kids plus about 20%. Siblings show up, and tableware is cheaper to over-buy than to run out of mid-party.",
  },
  {
    q: "What's the easiest way to make a party look decorated?",
    a: "One focal point beats scattered decorations: a balloon garland or bouquet cluster behind the cake table photographs well and takes under an hour to set up.",
  },
];

const KidsBirthdayPartyChecklist = () => (
  <GuideLayout
    slug="kids-birthday-party-checklist"
    heading="Kids' Birthday Party Checklist"
    metaTitle="Kids' Birthday Party Checklist — Week by Week | Party Planet Brandon"
    metaDescription="A week-by-week kids' birthday party checklist plus a full shopping list for decorations, tableware, balloons and favors, from Party Planet Brandon."
    intro={
      <>
        Use this as your countdown. It's the same order we walk parents through
        in the store, and it keeps the morning-of scramble down to loading the
        car.
      </>
    }
    faqs={FAQS}
  >
    <LandingSection title="4 weeks out">
      <ul className="list-disc space-y-2 pl-5">
        <li>Pick the date, time and place</li>
        <li>Agree on a theme with the birthday kid</li>
        <li>Write the guest list and send invitations</li>
      </ul>
    </LandingSection>

    <LandingSection title="2 weeks out">
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Order themed tableware, banners and decorations — browse{" "}
          <Link to="/shop/themes-occasions" className="text-primary underline underline-offset-2">
            themes &amp; occasions
          </Link>
        </li>
        <li>Order the cake and confirm any food allergies</li>
        <li>Plan two or three games and buy prizes</li>
        <li>Fill favor bags</li>
      </ul>
    </LandingSection>

    <LandingSection title="1 week out">
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Order balloons and pick your pickup time —{" "}
          <Link to="/shop/balloons" className="text-primary underline underline-offset-2">
            shop balloons
          </Link>
        </li>
        <li>Confirm headcount and buy tableware for guests +20%</li>
        <li>Charge camera or phone, make a music playlist</li>
      </ul>
    </LandingSection>

    <LandingSection title="Day before &amp; day of">
      <ul className="list-disc space-y-2 pl-5">
        <li>Build the balloon garland or backdrop (air-filled holds overnight indoors)</li>
        <li>Set the cake table, favors and drinks station</li>
        <li>Pick up helium balloons a few hours before — not the night before</li>
        <li>Ice down drinks, cut fruit, set out trash bags</li>
      </ul>
      <p>
        Doing the balloons yourself? Our{" "}
        <Link to="/guides/how-many-balloons-for-an-arch" className="text-primary underline underline-offset-2">
          balloon arch count guide
        </Link>{" "}
        tells you exactly how many to buy.
      </p>
    </LandingSection>
  </GuideLayout>
);

export default KidsBirthdayPartyChecklist;
