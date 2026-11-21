import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import wide1920 from "@/assets/christmas-scene/christmas_catalog_store_wide.webp.asset.json";
import wide960 from "@/assets/christmas-scene/christmas_catalog_store_960.webp.asset.json";
import portraitImg from "@/assets/christmas-scene/christmas_catalog_store_portrait.webp.asset.json";
import { CHRISTMAS_SHOP_HREF } from "@/config/christmas-scene";

export const CHRISTMAS_SCENE_POSTERS = {
  wide: wide1920.url,
  wideSmall: wide960.url,
  portrait: portraitImg.url,
};

const PORTRAIT_QUERY = "(max-width: 639px)";

/**
 * Real catalog product cutouts in a Christmas shop backdrop, composed as a
 * single still image. Headline and button remain live HTML.
 */
const ChristmasSceneHero = () => (
  <div className="relative flex h-full flex-col overflow-hidden rounded-[24px] bg-xm-red-deep ring-1 ring-black/10 shadow-[0_18px_40px_-18px_hsl(var(--xm-red-deep)/0.55)]">
    <div className="relative aspect-[4/5] w-full sm:aspect-[2/1] xl:aspect-auto xl:h-full">
      <picture>
        <source media={PORTRAIT_QUERY} srcSet={portraitImg.url} />
        <img
          src={wide1920.url}
          srcSet={`${wide960.url} 960w, ${wide1920.url} 1920w`}
          sizes="(min-width: 1280px) 900px, 100vw"
          alt="Christmas shop display with a Santa suit, Grinch balloon and inflatable, nutcracker, Christmas tree, truck, elves and Santa sleigh balloons"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[right_center]"
        />
      </picture>
      {/* Readability scrim behind the headline (tablet/desktop overlay only) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-xm-red-deep/70 from-0% via-xm-red-deep/25 via-22% to-transparent to-40% md:block"
      />
    </div>

    <div className="relative z-10 px-5 pb-6 pt-5 sm:px-7 md:absolute md:inset-y-0 md:left-0 md:flex md:w-[42%] md:flex-col md:justify-center md:px-9 md:py-0 xl:w-[34%] xl:px-10">
      <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-xm-gold sm:text-[11px]">
        Party Planet Brandon
      </p>
      <h2 className="mt-2 font-display text-[clamp(28px,7vw,34px)] font-semibold leading-[1.02] tracking-tight text-xm-cream md:text-[clamp(30px,3.6vw,42px)] xl:text-[clamp(30px,2.5vw,38px)]">
        Step Inside the Christmas Shop
      </h2>
      <p className="mt-3 max-w-[30ch] text-[14px] leading-relaxed text-xm-cream/80 md:text-[15px]">
        Santa suits, Grinch favorites, festive balloons and holiday magic.
      </p>
      <div className="mt-5">
        <Link
          to={CHRISTMAS_SHOP_HREF}
          className="btn-base inline-flex h-12 items-center gap-2 rounded-full bg-xm-gold px-6 text-[15px] font-semibold text-xm-red-deep shadow-[0_10px_24px_-12px_hsl(var(--xm-gold)/0.8)] hover:-translate-y-px hover:bg-xm-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-cream focus-visible:ring-offset-2 focus-visible:ring-offset-xm-red-deep"
        >
          Shop Christmas
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  </div>
);

export default ChristmasSceneHero;
