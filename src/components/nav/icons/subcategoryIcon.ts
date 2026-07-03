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
import catIcon from "@/assets/nav-icons/cat.png.asset.json";
import fleurIcon from "@/assets/nav-icons/fleur-de-lis.png.asset.json";
import maskIcon from "@/assets/nav-icons/mask.png.asset.json";
import cowboyIcon from "@/assets/nav-icons/cowboy.png.asset.json";
import heroIcon from "@/assets/nav-icons/hero.png.asset.json";
import screamIcon from "@/assets/nav-icons/scream.png.asset.json";
import glassesIcon from "@/assets/nav-icons/glasses-with-mustache.png.asset.json";
import zombieIcon from "@/assets/nav-icons/zombie.png.asset.json";
import { createElement } from "react";

/**
 * Build a component that renders an <img> but matches the Lucide icon call
 * signature (`className`, `strokeWidth`, `aria-hidden`) so it drops into the
 * existing nav consumers without changes.
 */
function makeImageIcon(url: string, alt = "") {
  const Icon = ({ className, ...rest }: { className?: string; strokeWidth?: number; [k: string]: any }) => {
    // strip strokeWidth (SVG-only) so it doesn't hit the DOM
    delete rest.strokeWidth;
    return createElement("img", {
      src: url,
      alt,
      draggable: false,
      className: `${className ?? ""} object-contain`.trim(),
      ...rest,
    });
  };
  Icon.displayName = "ImageIcon";
  return Icon;
}

const KidsCostumeIcon = makeImageIcon(catIcon.url);
const MardiGrasIcon = makeImageIcon(fleurIcon.url);
const MasqueradeIcon = makeImageIcon(maskIcon.url);
const WesternIcon = makeImageIcon(cowboyIcon.url);
const SuperheroIcon = makeImageIcon(heroIcon.url);
const HorrorIcon = makeImageIcon(screamIcon.url);
const FunnyIcon = makeImageIcon(glassesIcon.url);
const MovieTvIcon = makeImageIcon(zombieIcon.url);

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
  superheroes: SuperheroIcon as any,
  "superheroes-costumes": SuperheroIcon as any,
  "horror-scary": HorrorIcon as any,
  "scary-horror": HorrorIcon as any,
  "beach-tropical": Leaf,
  funny: FunnyIcon as any,
  "funny-meme": FunnyIcon as any,
  "funny-meme-costumes": FunnyIcon as any,
  "movie-tv": MovieTvIcon as any,
  "movie-tv-costumes": MovieTvIcon as any,
  "movie-tv-inspired": MovieTvIcon as any,
  "kids-costumes": KidsCostumeIcon as any,
  "mardi-gras": MardiGrasIcon as any,
  "mardi-gras-costumes": MardiGrasIcon as any,
  masquerade: MasqueradeIcon as any,
  "masquerade-costumes": MasqueradeIcon as any,
  western: WesternIcon as any,
  "western-costumes": WesternIcon as any,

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