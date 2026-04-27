/**
 * Visual + tagline metadata for top-level categories. Kept separate from
 * `categories.ts` so the structural tree stays purely data and the menu
 * can pick its own icons / images without bloating the config.
 *
 * Slugs MUST match top-level entries in src/config/categories.ts.
 */
import {
  Drama,
  PartyPopper,
  Cake,
  Sparkles,
  CalendarHeart,
  Gift,
  Palette,
  Printer,
  type LucideIcon,
} from "lucide-react";

import imgCostumes from "@/assets/category-costumes.jpg";
import imgBalloons from "@/assets/category-balloons.jpg";
import imgBirthday from "@/assets/hero-birthday.jpg";
import imgGraduation from "@/assets/hero-graduation.jpg";
import imgWedding from "@/assets/hero-wedding.jpg";
import imgColor from "@/assets/cat-color.png";
import imgSeasonal from "@/assets/cat-seasonal.png";
import imgAccessories from "@/assets/accessory-plates.png";

export type CategoryMeta = {
  icon: LucideIcon;
  /** Soft accent color (HSL triplet, no hsl()) used for chip backgrounds. */
  accent: string;
  tagline: string;
  image: string;
};

export const CATEGORY_META: Record<string, CategoryMeta> = {
  costumes: {
    icon: Drama,
    accent: "350 80% 92%",
    tagline: "For every age, era, and occasion.",
    image: imgCostumes,
  },
  balloons: {
    icon: PartyPopper,
    accent: "200 85% 90%",
    tagline: "Latex, mylar, bouquets — fully inflated.",
    image: imgBalloons,
  },
  birthdays: {
    icon: Cake,
    accent: "30 95% 88%",
    tagline: "Character themes & milestone moments.",
    image: imgBirthday,
  },
  themes: {
    icon: Sparkles,
    accent: "275 70% 90%",
    tagline: "Show up themed for any occasion.",
    image: imgWedding,
  },
  seasonal: {
    icon: CalendarHeart,
    accent: "150 55% 88%",
    tagline: "Holiday-ready, all year long.",
    image: imgSeasonal,
  },
  "party-supplies": {
    icon: Gift,
    accent: "45 95% 86%",
    tagline: "Plates, favors, decor & extras.",
    image: imgAccessories,
  },
  colors: {
    icon: Palette,
    accent: "220 70% 90%",
    tagline: "Match your party's palette.",
    image: imgColor,
  },
  "custom-printing": {
    icon: Printer,
    accent: "10 80% 88%",
    tagline: "Personalized banners & balloons.",
    image: imgGraduation,
  },
};

/** Safe lookup — falls back to a neutral default if a slug isn't mapped. */
export const getCategoryMeta = (slug: string): CategoryMeta => {
  return (
    CATEGORY_META[slug] ?? {
      icon: Sparkles,
      accent: "210 20% 92%",
      tagline: "",
      image: imgBalloons,
    }
  );
};
