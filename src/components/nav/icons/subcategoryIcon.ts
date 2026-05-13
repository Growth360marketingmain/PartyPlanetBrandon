import {
  Cake,
  PartyPopper,
  Ghost,
  Snowflake,
  Heart,
  Printer,
  Sparkles,
  Star,
  Flower2,
  Gift,
  Leaf,
  Moon,
  Crown,
  Wand2,
  Trees,
  CandyCane,
  Drama,
  CalendarHeart,
  Baby,
  GraduationCap,
  Flag,
  Music,
  Drumstick,
  Candy,
  ShoppingBag,
  Camera,
  Scissors,
  Palette,
  Bath,
  Shirt,
  Castle,
  Rocket,
  Dog,
  Smile,
  Film,
  type LucideIcon,
} from "lucide-react";
import BalloonIcon from "@/components/nav/icons/BalloonIcon";

/**
 * Map a subcategory slug to a literal Lucide-style icon.
 * Falls back to a parent-category icon when the slug isn't explicitly mapped.
 */
const ICON_BY_SLUG: Record<string, LucideIcon | typeof BalloonIcon> = {
  // Balloons
  latex: BalloonIcon,
  mylar: Sparkles,
  "mylar-foil-balloons": Sparkles,
  shapes: Star,
  bouquets: Flower2,
  "birthday-balloons": Cake,
  "balloon-accessories": Wand2,

  // Birthdays / themes
  milestone: Cake,
  barbie: Crown,
  bluey: Dog,
  encanto: Sparkles,
  frozen: Snowflake,
  "harry-potter": Wand2,
  mario: Castle,
  "mickey-mouse": Star,
  "paw-patrol": Dog,
  spiderman: Rocket,

  // Costumes
  theme: Drama,
  accessories: Crown,
  superheroes: Rocket,
  "horror-scary": Ghost,
  "beach-tropical": Leaf,
  funny: Smile,
  "movie-tv": Film,

  // Seasonal
  christmas: Trees,
  easter: Flower2,
  fall: Leaf,
  halloween: Ghost,
  "fathers-day": Heart,
  "mothers-day": Flower2,
  "new-years": Sparkles,
  "st-patricks-day": Leaf,
  thanksgiving: Drumstick,
  "valentines-day": Heart,

  // Party supplies
  candles: Cake,
  candy: Candy,
  "favor-bags": Gift,
  "gift-bags": ShoppingBag,
  "party-favors": PartyPopper,
  pinatas: Star,
  streamers: Sparkles,
  "tiaras-crowns": Crown,
  "tissue-paper": Scissors,
  "wrapping-paper": Gift,

  // Themes & occasions
  "baby-shower": Baby,
  bachelorette: Heart,
  casino: Star,
  decades: Music,
  fiesta: PartyPopper,
  graduation: GraduationCap,
  military: Star,
  patriotic: Flag,
  pride: Heart,
  retirement: Bath,

  // Custom printing
  banners: Flag,
  signs: Printer,
  invitations: Camera,
  apparel: Shirt,
  art: Palette,
};

const PARENT_FALLBACK: Record<string, LucideIcon | typeof BalloonIcon> = {
  balloons: BalloonIcon,
  "balloon-bouquets": Flower2,
  birthdays: Cake,
  birthday: Cake,
  "birthday-balloons": Cake,
  graduation: GraduationCap,
  "graduation-balloons": GraduationCap,
  "seasonal-holiday": Snowflake,
  costumes: Ghost,
  seasonal: Snowflake,
  "party-supplies": PartyPopper,
  "themes-occasions": CalendarHeart,
  "custom-printing": Printer,
};

export function subcategoryIcon(parentSlug: string, slug: string) {
  return ICON_BY_SLUG[slug] ?? PARENT_FALLBACK[parentSlug] ?? Sparkles;
}

export type SubcategoryIcon = ReturnType<typeof subcategoryIcon>;