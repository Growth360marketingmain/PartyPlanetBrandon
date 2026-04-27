/**
 * Rotating promo slides for the mega menu's featured panel.
 *
 * Each promo deep-links into a specific category branch (use real slugs
 * from src/config/categories.ts so the link works immediately and the
 * landing page renders the right products + filters).
 *
 * Add/remove freely — the carousel adapts. Keep `eyebrow` short (1-2 words),
 * `title` punchy (≤4 words), and `tagline` ≤80 chars so it fits the card.
 */
import imgBalloons from "@/assets/category-balloons.jpg";
import imgBirthday from "@/assets/hero-birthday.jpg";
import imgGraduation from "@/assets/hero-graduation.jpg";
import imgWedding from "@/assets/hero-wedding.jpg";
import imgCostumes from "@/assets/category-costumes.jpg";
import imgSeasonal from "@/assets/cat-seasonal.png";

export type Promo = {
  id: string;
  eyebrow: string;
  title: string;
  tagline: string;
  ctaLabel: string;
  /** Category slug to deep-link into. */
  slug: string;
  image: string;
  /** Optional accent for the eyebrow chip (HSL triplet, no hsl()). */
  accent?: string;
};

export const MEGA_MENU_PROMOS: Promo[] = [
  {
    id: "halloween",
    eyebrow: "Seasonal Pick",
    title: "Halloween Hub",
    tagline: "Costumes, decor & spooky favors — all in one stop.",
    ctaLabel: "Shop Halloween",
    slug: "seasonal-halloween",
    image: imgCostumes,
    accent: "20 95% 60%",
  },
  {
    id: "graduation",
    eyebrow: "Trending",
    title: "Graduation 2026",
    tagline: "Caps off — balloons, leis, and school-color decor.",
    ctaLabel: "Shop Graduation",
    slug: "themes-graduation",
    image: imgGraduation,
    accent: "215 95% 55%",
  },
  {
    id: "milestone",
    eyebrow: "Birthdays",
    title: "Milestone Moments",
    tagline: "16th to 100th — make the big numbers count.",
    ctaLabel: "Shop Milestones",
    slug: "birthdays-milestones",
    image: imgBirthday,
    accent: "320 75% 55%",
  },
  {
    id: "balloon-bouquets",
    eyebrow: "Best Seller",
    title: "Balloon Bouquets",
    tagline: "Pre-built or build-your-own. Delivered ready to gift.",
    ctaLabel: "Shop Bouquets",
    slug: "balloons-bouquets",
    image: imgBalloons,
    accent: "200 90% 50%",
  },
  {
    id: "themes",
    eyebrow: "Curated",
    title: "Themed Parties",
    tagline: "Baby showers, retirement, fiesta — show up themed.",
    ctaLabel: "Browse Themes",
    slug: "themes",
    image: imgWedding,
    accent: "275 70% 55%",
  },
  {
    id: "seasonal",
    eyebrow: "Year Round",
    title: "Seasonal Picks",
    tagline: "Holiday-ready supplies for every time of year.",
    ctaLabel: "Shop Seasonal",
    slug: "seasonal",
    image: imgSeasonal,
    accent: "150 60% 45%",
  },
];
