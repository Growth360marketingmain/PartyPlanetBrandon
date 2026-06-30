import {
  Cake,
  CalendarHeart,
  Drama,
  Gift,
  GraduationCap,
  Palette,
  PartyPopper,
  Sparkles,
  Wand2,
  Stars,
  type LucideIcon,
} from "lucide-react";
import balloonAsset from "@/assets/balloon.png.asset.json";
import cakeAsset from "@/assets/cake.png.asset.json";
import discoBallAsset from "@/assets/disco-ball.png.asset.json";
import foodAsset from "@/assets/food.png.asset.json";
import jesterAsset from "@/assets/jester.png.asset.json";
import partyPopperAsset from "@/assets/party-popper.png.asset.json";
import pumpkinAsset from "@/assets/pumpkin.png.asset.json";

/** Optional image overrides for hub nav icons. When set, this image is
 *  rendered instead of the lucide icon for that hub. */
export const HUB_NAV_IMAGES: Record<string, string> = {
  balloons: balloonAsset.url,
  birthdays: cakeAsset.url,
  costumes: jesterAsset.url,
  "party-supplies": partyPopperAsset.url,
  seasonal: pumpkinAsset.url,
  "shop-by-color": foodAsset.url,
  themes: discoBallAsset.url,
  "themes-occasions": discoBallAsset.url,
  "themes-and-occasions": discoBallAsset.url,
};

export const HUB_ICONS: Record<string, LucideIcon> = {
  costumes: Drama,
  "party-supplies": PartyPopper,
  seasonal: CalendarHeart,
  "shop-by-color": Palette,
  themes: Wand2,
  "themes-occasions": Wand2,
  "themes-and-occasions": Wand2,
  balloons: Stars,
  birthdays: Cake,
  gifts: Gift,
  graduation: GraduationCap,
};

export const iconForHub = (slug: string): LucideIcon =>
  HUB_ICONS[slug.toLowerCase()] ?? PartyPopper;

export const DEFAULT_HUB_ICON: LucideIcon = PartyPopper;

/**
 * Per-hub accent color tokens used for the playful nav buttons.
 * `tint` is a soft pastel background on hover, `ink` is the icon/text accent.
 */
export type HubAccent = { tint: string; ring: string; ink: string; dot: string };

export const HUB_ACCENTS: Record<string, HubAccent> = {
  costumes:        { tint: "#FDECF4", ring: "#F8C7DD", ink: "#D6336C", dot: "#EC4899" },
  "party-supplies":{ tint: "#FFF1E0", ring: "#FFD8A8", ink: "#E8590C", dot: "#FB8C00" },
  seasonal:        { tint: "#E7F5EF", ring: "#B7E4C7", ink: "#2B8A3E", dot: "#22C55E" },
  "shop-by-color": { tint: "#F3ECFF", ring: "#D7C4FA", ink: "#6741D9", dot: "#8B5CF6" },
  themes:          { tint: "#FFF7DB", ring: "#FFE69A", ink: "#B7791F", dot: "#F59E0B" },
  "themes-occasions":     { tint: "#FFF7DB", ring: "#FFE69A", ink: "#B7791F", dot: "#F59E0B" },
  "themes-and-occasions": { tint: "#FFF7DB", ring: "#FFE69A", ink: "#B7791F", dot: "#F59E0B" },
  balloons:        { tint: "#E3F2FF", ring: "#B6DCFE", ink: "#1971C2", dot: "#3B82F6" },
  birthdays:       { tint: "#FFE9F0", ring: "#FFC2D4", ink: "#C2255C", dot: "#F43F5E" },
  gifts:           { tint: "#FDECEC", ring: "#F8C9C9", ink: "#C92A2A", dot: "#EF4444" },
  graduation:      { tint: "#E8F0FE", ring: "#BBD0FB", ink: "#1C4ED8", dot: "#2563EB" },
};

const ACCENT_FALLBACKS: HubAccent[] = [
  { tint: "#FFE9F0", ring: "#FFC2D4", ink: "#C2255C", dot: "#F43F5E" },
  { tint: "#E3F2FF", ring: "#B6DCFE", ink: "#1971C2", dot: "#3B82F6" },
  { tint: "#FFF1E0", ring: "#FFD8A8", ink: "#E8590C", dot: "#FB8C00" },
  { tint: "#E7F5EF", ring: "#B7E4C7", ink: "#2B8A3E", dot: "#22C55E" },
  { tint: "#F3ECFF", ring: "#D7C4FA", ink: "#6741D9", dot: "#8B5CF6" },
  { tint: "#FFF7DB", ring: "#FFE69A", ink: "#B7791F", dot: "#F59E0B" },
];

export const accentForHub = (slug: string, index = 0): HubAccent => {
  const key = slug.toLowerCase();
  return HUB_ACCENTS[key] ?? ACCENT_FALLBACKS[index % ACCENT_FALLBACKS.length];
};