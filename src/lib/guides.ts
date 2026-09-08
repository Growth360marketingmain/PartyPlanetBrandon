/**
 * Registry of the party-planning guides. Used by the /guides hub, the
 * related-reading blocks and the sitemap so every guide is linked from
 * somewhere crawlable.
 */
export type GuideEntry = {
  slug: string;
  title: string;
  /** Short teaser used on the hub cards + meta descriptions. */
  blurb: string;
  /** Grouping label shown on the hub. */
  topic: "Balloons" | "Parties" | "Costumes";
  minutes: number;
};

export const GUIDES: GuideEntry[] = [
  {
    slug: "how-to-make-balloon-bouquets",
    title: "How to Make a Balloon Bouquet",
    blurb:
      "Sizes, colors, ribbon lengths and weighting — build a bouquet that looks like it came from the shop.",
    topic: "Balloons",
    minutes: 6,
  },
  {
    slug: "how-many-balloons-for-an-arch",
    title: "How Many Balloons Do You Need for an Arch?",
    blurb:
      "Balloon counts by arch length and style, plus what a garland kit actually needs.",
    topic: "Balloons",
    minutes: 5,
  },
  {
    slug: "how-long-do-helium-balloons-last",
    title: "How Long Do Helium Balloons Last?",
    blurb:
      "Float times for latex and foil balloons, what shortens them, and how to make them last longer.",
    topic: "Balloons",
    minutes: 4,
  },
  {
    slug: "kids-birthday-party-checklist",
    title: "Kids' Birthday Party Checklist",
    blurb:
      "A week-by-week plan and a shopping list so nothing gets forgotten the morning of the party.",
    topic: "Parties",
    minutes: 6,
  },
  {
    slug: "gender-reveal-party-ideas",
    title: "Gender Reveal Party Ideas That Actually Work",
    blurb:
      "Reveal methods ranked by how well they photograph, plus what to buy for each one.",
    topic: "Parties",
    minutes: 5,
  },
  {
    slug: "halloween-decorating-ideas",
    title: "Halloween Decorating Ideas for Your Yard and Porch",
    blurb:
      "Animatronics, fog, lighting and layout tips for a haunt that reads well from the street.",
    topic: "Parties",
    minutes: 6,
  },
  {
    slug: "how-to-pick-a-costume-size",
    title: "How to Pick the Right Costume Size",
    blurb:
      "Costume sizing runs differently from everyday clothes. Here's how to measure and choose.",
    topic: "Costumes",
    minutes: 4,
  },
];

export const guideHref = (slug: string) => `/guides/${slug}`;

export const otherGuides = (slug: string, count = 3) =>
  GUIDES.filter((g) => g.slug !== slug).slice(0, count);
