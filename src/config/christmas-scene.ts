import treeCard from "@/assets/christmas-scene/christmas_scene_card_tree.webp.asset.json";
import truckCard from "@/assets/christmas-scene/christmas_scene_card_truck.webp.asset.json";
import elvesCard from "@/assets/christmas-scene/christmas_scene_card_elves.webp.asset.json";

/**
 * Products featured in the "Step Inside the Christmas Shop" hero video, in the
 * order they appear on screen. The video is rendered from these exact catalog
 * photos, so the "Shop the scene" cards must use the same Woo IDs and slugs.
 * If one of these is ever swapped, re-render the scene with the new product.
 */
export type ChristmasSceneProduct = {
  wooId: number;
  slug: string;
  /** Catalog name, shown until live data loads. */
  name: string;
  /** Crop of this product from the styled scene (card image). */
  sceneImage: string;
};

export const CHRISTMAS_SCENE_PRODUCTS: readonly ChristmasSceneProduct[] = [
  {
    wooId: 41268,
    slug: "39-opal-christmas-tree-balloon",
    name: '39" Opal Christmas Tree Balloon',
    sceneImage: treeCard.url,
  },
  {
    wooId: 39559,
    slug: "47-christmas-truck-balloon",
    name: '47" Christmas Truck Balloon',
    sceneImage: truckCard.url,
  },
  {
    wooId: 39943,
    slug: "53-christmas-elves-airloonz-balloon",
    name: '53" Christmas Elves Airloonz Balloon',
    sceneImage: elvesCard.url,
  },
];

/** Existing Christmas shopping destination used by the hero's main button. */
export const CHRISTMAS_SHOP_HREF = "/search?q=christmas";
