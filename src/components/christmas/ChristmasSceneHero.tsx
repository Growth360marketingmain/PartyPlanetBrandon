import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import wide1920 from "@/assets/christmas-scene/christmas_balloon_wonderland_1920.webp.asset.json";
import wide960 from "@/assets/christmas-scene/christmas_balloon_wonderland_960.webp.asset.json";
import { CHRISTMAS_SHOP_HREF } from "@/config/christmas-scene";

export const CHRISTMAS_SCENE_POSTERS = {
  wide: wide1920.url,
  wideSmall: wide960.url,
};

/**
 * Christmas shop still image shown whole (never cropped) at its native 12:5
 * shape on every screen; headline and button sit below as live HTML so they
 * never cover anything in the picture.
 */
const ChristmasSceneHero = () => (
  <div className="flex flex-col">
    <div className="relative aspect-[12/5] w-full overflow-hidden rounded-2xl bg-secondary">
      <img
        src={wide1920.url}
        srcSet={`${wide960.url} 960w, ${wide1920.url} 1920w`}
        sizes="(min-width: 1400px) 1352px, 100vw"
        width={1920}
        height={800}
        alt="Party Planet Christmas shop with a Santa suit, Grinch balloon, reindeer and elf balloons, holiday plates, napkins, cups, treat bags and Santa hats"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain"
      />
    </div>

    <div className="flex flex-col gap-5 pt-6 md:flex-row md:items-end md:justify-between md:gap-10 md:pt-8">
      <div className="min-w-0">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Party Planet Brandon
        </p>
        <h2 className="mt-2 text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] text-foreground sm:text-[34px] lg:text-[40px]">
          Step inside the Christmas shop
        </h2>
        <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground sm:text-[16px]">
          Santa suits, Grinch favorites, festive balloons and holiday party supplies, ready for pickup in Brandon.
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
        <Link
          to={CHRISTMAS_SHOP_HREF}
          className="btn-base btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 text-[15px] font-semibold"
        >
          Shop Christmas
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <Link
          to="/shop/balloons/bouquets"
          className="btn-base btn-secondary inline-flex h-12 items-center justify-center rounded-[10px] px-6 text-[15px] font-semibold"
        >
          Customize a bouquet
        </Link>
      </div>
    </div>
  </div>
);

export default ChristmasSceneHero;
