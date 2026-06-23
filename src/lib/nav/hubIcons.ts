import {
  Cake,
  Calendar,
  Drama,
  Gift,
  GraduationCap,
  Palette,
  PartyPopper,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

/**
 * Shared icon mapping for top-level hub categories — used in the main
 * nav AND the shop sidebar so both surfaces stay visually aligned.
 */
export const HUB_ICONS: Record<string, LucideIcon> = {
  costumes: Drama,
  "party-supplies": PartyPopper,
  seasonal: Calendar,
  "shop-by-color": Palette,
  themes: Sparkles,
  "themes-occasions": Sparkles,
  "themes-and-occasions": Sparkles,
  balloons: Sparkles,
  birthdays: Cake,
  gifts: Gift,
  graduation: GraduationCap,
};

export const iconForHub = (slug: string): LucideIcon =>
  HUB_ICONS[slug.toLowerCase()] ?? PartyPopper;

export const DEFAULT_HUB_ICON: LucideIcon = PartyPopper;