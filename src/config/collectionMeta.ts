import imgBirthday from "@/assets/hero-birthday.jpg";
import imgGraduation from "@/assets/hero-graduation.jpg";
import imgWedding from "@/assets/hero-wedding.jpg";
import imgBalloons from "@/assets/hero-balloons.jpg";

export type CollectionMeta = {
  title: string;
  eyebrow: string;
  description: string;
  image: string;
  /** Filter applied to the global mock catalog to derive products. */
  filter?: (p: import("@/lib/mockProducts").MockProduct) => boolean;
};

export const COLLECTION_META: Record<string, CollectionMeta> = {
  "new-arrivals": {
    title: "New arrivals",
    eyebrow: "Just in",
    description:
      "The freshest drops across costumes, balloons, themes and party essentials — handpicked by our editors every week.",
    image: imgBirthday,
    filter: (p) => !!p.flags?.new,
  },
  bestsellers: {
    title: "Bestsellers",
    eyebrow: "Customer favorites",
    description:
      "The party-tested, host-approved icons our community keeps coming back for.",
    image: imgWedding,
    filter: (p) => !!p.flags?.bestseller,
  },
  "on-sale": {
    title: "On sale",
    eyebrow: "Limited time",
    description:
      "Editor-curated markdowns. When they're gone, they're gone.",
    image: imgBalloons,
    filter: (p) => !!(p.compareAtPrice && p.compareAtPrice > p.price),
  },
  featured: {
    title: "Featured",
    eyebrow: "Editor's selection",
    description:
      "A rotating capsule of our favorite styles, themes and finds — refreshed every season.",
    image: imgGraduation,
  },
};

export const getCollectionMeta = (slug: string): CollectionMeta => {
  return (
    COLLECTION_META[slug] ?? {
      title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      eyebrow: "Collection",
      description: "A curated edit from our editors.",
      image: imgBirthday,
    }
  );
};