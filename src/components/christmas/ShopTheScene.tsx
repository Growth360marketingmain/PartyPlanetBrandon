import { ProductCard } from "@/components/ProductCategorySection";
import { useDbProductBySlug } from "@/lib/woo/useDbProducts";
import { CHRISTMAS_SCENE_PRODUCTS, type ChristmasSceneProduct } from "@/config/christmas-scene";

function SceneCard({ item }: { item: ChristmasSceneProduct }) {
  const { product } = useDbProductBySlug(item.slug);
  // Only trust live data for the exact product shown in the video.
  const live = product && product.id === String(item.wooId) ? product : null;
  const price = live ? (live.salePrice ?? live.price) : null;
  return (
    <ProductCard
      product={{
        name: live?.name ?? item.name,
        image: item.sceneImage,
        imageFit: "cover",
        priceRange: price ? `$${price.toFixed(2)}` : "",
        availability: live ? (live.inStock ? "In stock" : "Out of stock") : undefined,
        href: `/product/${item.slug}`,
      }}
    />
  );
}

/** Cards for the products in the Christmas hero video, in order of appearance. */
const ShopTheScene = () => (
  <section aria-labelledby="shop-the-scene-title" className="w-full">
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-xm-green sm:text-[11px]">
          Featured in the video
        </p>
        <h2 id="shop-the-scene-title" className="mt-1 font-display text-[22px] font-semibold tracking-tight text-xm-red sm:text-[26px]">
          Shop the scene
        </h2>
      </div>
    </div>
    <ul
      className="-mx-3 flex snap-x snap-mandatory scroll-px-3 gap-4 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
      aria-label="Products in the Christmas shop scene"
    >
      {CHRISTMAS_SCENE_PRODUCTS.map((item) => (
        <li key={item.wooId} className="w-[72%] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none">
          <SceneCard item={item} />
        </li>
      ))}
    </ul>
  </section>
);

export default ShopTheScene;
