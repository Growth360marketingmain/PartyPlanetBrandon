import {
  Anchor, Award, Backpack, Baby, Blocks, Bone, Box, Boxes, Brush, Cake, Candy,
  CalendarHeart, Car, Circle, CircleDot, Clapperboard, Clover, Coffee, Crown,
  CupSoda, Diamond, Dices, Disc3, Dog, Dribbble, Drumstick, Egg, Fish, Flag,
  Flame, Flower2, Gamepad2, Gem, Gift, Globe, GraduationCap, Guitar, HardHat,
  Heart, Landmark, Laugh, Leaf, Martini, Mail, Music, Palette, PartyPopper,
  PersonStanding, Pickaxe, Rainbow, Ribbon, School, Scroll, Shapes, Shield,
  Shirt, Skull, Snowflake, Spline, SprayCan, Star, Swords, Ghost, Trophy,
  Truck, TreePalm, TreePine, User, Users, Utensils, Volleyball, Waves, Wrench,
  Zap,
} from "lucide-react";
import {
  BalloonBouquetIcon, BalloonPumpIcon, BalloonWeightIcon, BeadsIcon,
  CostumeMaskIcon, CowboyHatIcon, FavorBagIcon, FishingIcon, FleurDeLisIcon,
  FoilBalloonIcon, HeliumTankIcon, HiFloatIcon, LatexBalloonIcon,
  LetterBalloonIcon, NumberBalloonIcon, PaperShredIcon, PartyButtonIcon,
  PartyCurtainIcon, PartyHatIcon, PinataIcon, PuffBallIcon, RibbonSpoolIcon,
  SashIcon, SillyStringIcon, StreamerIcon, TableCoverIcon, TasselIcon,
  TiaraIcon, TissuePaperIcon, WigIcon, WrappingPaperIcon,
} from "./customIcons";

import type { ComponentType, SVGProps } from "react";

export type CategoryIcon = ComponentType<
  Omit<SVGProps<SVGSVGElement>, "strokeWidth"> & { strokeWidth?: number | string }
>;

// eslint-disable-next-line import/first
import { MILESTONE_ICONS } from "./milestoneIcons";

/**
 * Deliberate, slug-keyed semantic icon registry.
 *
 * Rule: an icon only ships when it actually depicts the category. Licensed
 * character themes (Barbie, Mario, Bluey...), school names, colors and
 * milestone ages intentionally have NO entry — they fall back to a neutral
 * text monogram, because a wrong icon is worse than no icon.
 */
const REGISTRY: Record<string, CategoryIcon> = {
  // ---- Hubs -----------------------------------------------------------
  balloons: BalloonBouquetIcon,
  birthdays: Cake,
  costumes: CostumeMaskIcon,
  "party-supplies": PartyHatIcon,
  seasonal: Snowflake,
  "shop-by-color": Palette,
  "themes-occasions": CalendarHeart,
  graduation: GraduationCap,

  // ---- Balloons -------------------------------------------------------
  latex: LatexBalloonIcon,
  mylar: FoilBalloonIcon,
  shapes: Shapes,
  bouquets: BalloonBouquetIcon,
  "birthday-balloons": Cake,
  "graduation-balloons": GraduationCap,
  "balloon-accessories": Wrench,

  // Latex sizes (same product, size-differentiated)
  "5-inch": LatexBalloonIcon,
  "11-inch": LatexBalloonIcon,
  "17-inch": LatexBalloonIcon,
  "24-inch": LatexBalloonIcon,
  "36-inch": LatexBalloonIcon,
  "260q": Spline, // twisting/modelling balloon

  // Mylar family
  standard: FoilBalloonIcon,
  jumbo: FoilBalloonIcon,
  "jumbo-plus": FoilBalloonIcon,
  "super-shape": Star,
  "letter-balloons": LetterBalloonIcon,
  "number-balloons": NumberBalloonIcon,
  "airloonz-airwalker": PersonStanding,

  // Balloon shapes
  heart: Heart,
  star: Star,
  round: Circle,
  orbz: Globe,
  cubez: Box,
  diamondz: Diamond,

  // Balloon accessories
  "balloon-kits": Boxes,
  "balloon-weights": BalloonWeightIcon,
  helium: HeliumTankIcon,
  "hi-float": HiFloatIcon,
  "pump-inflators": BalloonPumpIcon,
  ribbon: RibbonSpoolIcon,
  tassels: TasselIcon,
  "specialty-balloons": FoilBalloonIcon,

  // ---- Party supplies -------------------------------------------------
  beads: BeadsIcon,
  buttons: PartyButtonIcon,
  candles: Flame,
  "catering-supplies": TableCoverIcon,
  "favor-bags": FavorBagIcon,
  "gift-bags": Gift,
  "hair-spray": SprayCan,
  "paper-shred": PaperShredIcon,
  "party-curtains": PartyCurtainIcon,
  "party-favors": Gift,
  pinatas: PinataIcon,
  "puff-balls": PuffBallIcon,
  sashes: SashIcon,
  "silly-string": SillyStringIcon,
  streamers: StreamerIcon,
  "tiaras-crowns": TiaraIcon,
  "tissue-paper": TissuePaperIcon,
  "wrapping-paper": WrappingPaperIcon,
  tableware: Utensils,
  invitations: Mail,

  // ---- Costumes -------------------------------------------------------
  accessories: Gem,
  "mens-costumes": User,
  "womens-costumes": Users,
  "kids-costumes": Baby,
  "beach-tropical-costumes": TreePalm,
  "funny-costumes": Laugh,
  "horror-scary": Skull,
  "scary-horror": Skull,
  "movie-tv-costumes": Clapperboard,
  "superheroes-costumes": Shield,
  masquerade: CostumeMaskIcon,
  "mardi-gras": FleurDeLisIcon,
  "mardi-gras-themes-occasions": FleurDeLisIcon,
  western: CowboyHatIcon,
  pirates: Anchor,
  pirate: Anchor,
  "pirates-medieval": Swords,
  masks: CostumeMaskIcon,
  wigs: WigIcon,
  makeup: Brush,
  "fx-makeup": Brush,
  hats: PartyHatIcon,
  "weapons-prop": Swords,

  // ---- Seasonal -------------------------------------------------------
  "christmas-seasonal": TreePine,
  easter: Egg,
  fall: Leaf,
  halloween: Ghost,
  "mothers-day": Flower2,
  "fathers-day": Trophy,
  "new-years": PartyPopper,
  "st-patricks-day-seasonal": Clover,
  thanksgiving: Drumstick,
  "valentines-day": Heart,
  "june-10th": Flag,

  // ---- Themes & occasions --------------------------------------------
  "baby-shower": Baby,
  bachelorette: Martini,
  "back-to-school": Backpack,
  baseball: Volleyball,
  basketball: Dribbble,
  softball: Volleyball,
  soccer: Circle,
  football: Award,
  hockey: Disc3,
  golf: CircleDot,
  fishing: FishingIcon,
  "breast-cancer": Ribbon,
  casino: Dices,
  decades: Music,
  "dr-seuss": Shirt,
  fiesta: Guitar,
  gasparilla: Anchor,
  hawaiian: Waves,
  "kentucky-derby": Trophy,
  military: Shield,
  oktoberfest: CupSoda,
  patriotic: Flag,
  pride: Rainbow,
  retirement: Coffee,
  "rock-n-roll": Guitar,
  "welcome-home": Landmark,

  // ---- Graduation -----------------------------------------------------
  college: GraduationCap,
  highschool: School,
  "generic-graduation": Scroll,

  // ---- Misc themed --------------------------------------------------
  "milestone-birthday": Cake,

  // ---- Milestone ages (custom illustrated cake icons) -----------------
  ...MILESTONE_ICONS,

  "sweet-treat": Candy,
  "tea-party": Coffee,
  cars: Car,
  "monster-truck": Truck,
  construction: HardHat,
  "building-blocks": Blocks,
  minecraft: Pickaxe,
  "game-on": Gamepad2,
  shark: Fish,
  "baby-shark": Fish,
  mermaid: Waves,
  "jurassic-world": Bone,
  "paw-patrol": Dog,
  bluey: Dog,
  army: Shield,
  airforce: Zap,
  navy: Anchor,
  "navy-military": Anchor,
  marines: Shield,
  "coast-guard": Anchor,
  generic: PartyPopper,
};

const normalize = (slug: string) => slug.trim().toLowerCase();

/**
 * Returns the icon deliberately assigned to a category slug, or `null` when
 * no accurate icon exists (caller should render a text monogram instead).
 */
export function categoryIcon(slug: string): CategoryIcon | null {
  return REGISTRY[normalize(slug)] ?? null;
}
