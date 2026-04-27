/**
 * Lightweight slug → preview image mapping for the visual subcategory rail.
 * Falls back to the parent's category image (from `categoryMeta`) when a
 * subcategory has no dedicated artwork yet — so the rail always renders.
 */
import imgCostumes from "@/assets/category-costumes.jpg";
import imgBalloons from "@/assets/category-balloons.jpg";
import imgBirthday from "@/assets/hero-birthday.jpg";
import imgWedding from "@/assets/hero-wedding.jpg";
import imgGraduation from "@/assets/hero-graduation.jpg";
import imgSeasonal from "@/assets/cat-seasonal.png";
import imgColor from "@/assets/cat-color.png";
import imgAccessories from "@/assets/accessory-plates.png";
import imgPlates from "@/assets/accessory-plates.png";
import imgCups from "@/assets/accessory-cups.png";
import imgNapkins from "@/assets/accessory-napkins.png";

import { getCategoryMeta } from "@/config/categoryMeta";
import { getCategoryPath } from "@/config/categories";

const MAP: Record<string, string> = {
  // Costumes
  "costumes-mens": imgCostumes,
  "costumes-womens": imgCostumes,
  "costumes-kids": imgCostumes,
  "costumes-superheroes": imgCostumes,
  "costumes-horror": imgCostumes,
  "costumes-funny": imgCostumes,
  "costumes-themed": imgWedding,
  "costume-accessories": imgAccessories,
  // Balloons
  "balloons-latex": imgBalloons,
  "balloons-mylar": imgBalloons,
  "balloons-shapes": imgBalloons,
  "balloons-bouquets": imgBalloons,
  "balloons-accessories": imgAccessories,
  // Birthdays
  "birthdays-milestones": imgBirthday,
  "birthdays-characters": imgBirthday,
  "birthdays-generic-themes": imgBirthday,
  // Themes
  "themes-graduation": imgGraduation,
  "themes-sports": imgWedding,
  "themes-decades": imgWedding,
  // Party supplies
  "party-supplies-plates": imgPlates,
  "party-supplies-cups": imgCups,
  "party-supplies-napkins": imgNapkins,
  // Color & seasonal
  "colors": imgColor,
  "seasonal-christmas": imgSeasonal,
  "seasonal-halloween": imgSeasonal,
  "seasonal-easter": imgSeasonal,
};

/** Resolve a hero-style image for a subcategory slug, with parent fallback. */
export const getSubcategoryImage = (slug: string): string => {
  if (MAP[slug]) return MAP[slug];
  const trail = getCategoryPath(slug);
  // Walk up to the closest ancestor that has either a mapping or meta image.
  for (let i = trail.length - 2; i >= 0; i--) {
    const s = trail[i].slug;
    if (MAP[s]) return MAP[s];
  }
  const root = trail[0]?.slug ?? slug;
  return getCategoryMeta(root).image;
};
