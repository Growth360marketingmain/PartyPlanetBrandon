// Local cartoon product illustrations used as placeholder gallery shots.
import balloons from "@/assets/products/balloons.png";
import costumes from "@/assets/products/costumes.png";
import pinatas from "@/assets/products/pinatas.png";
import decorations from "@/assets/products/decorations.png";
import tableware from "@/assets/products/tableware.png";
import gifts from "@/assets/products/gifts.png";

export const PHOTOS: Record<string, string[]> = {
  balloons:    [balloons, balloons, balloons],
  costumes:    [costumes, costumes, costumes],
  pinatas:     [pinatas, pinatas, pinatas],
  decorations: [decorations, decorations, decorations],
  tableware:   [tableware, tableware, tableware],
  gifts:       [gifts, gifts, gifts],
};

export const photosFor = (category: string): string[] =>
  PHOTOS[category] ?? PHOTOS.balloons;