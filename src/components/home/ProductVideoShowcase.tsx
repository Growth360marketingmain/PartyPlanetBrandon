import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "@/components/shop/ProductImage";
import { homeProductVideos, type ProductVideo } from "@/config/home-product-videos";

const saveData = () =>
  typeof navigator !== "undefined" && Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays its clip only while on screen; photo-only when there is no clip, data saver is on or motion is reduced. */
const Media = ({ item }: { item: ProductVideo }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const useVideo = Boolean(item.video) && !saveData() && !reducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !useVideo) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          el.muted = true;
          if (!el.getAttribute("src") && item.video) el.src = item.video;
          el.play().catch(() => {});
        } else el.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [useVideo, item.video]);

  if (useVideo)
    return (
      <video
        ref={ref}
        muted
        autoPlay={load}
        poster={item.poster ?? item.image}
        loop
        playsInline
        preload="none"
        aria-hidden
        className="absolute inset-0 h-full w-full object-contain"
      />
    );
  return (
    <ProductImage
      src={item.image}
      alt=""
      size="hero"
      loading="lazy"
      imgClassName="absolute inset-0 h-full w-full object-contain p-[12%] mix-blend-multiply"
    />
  );
};

/** Homepage "See it, shop it" row: tall product clips with a bordered product card under each. */
const ProductVideoShowcase = () => {
  const track = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState({ i: 0, n: 1 });

  const update = () => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05));
    const max = el.scrollWidth - el.clientWidth;
    setPage({ n, i: max > 0 ? Math.round((el.scrollLeft / max) * (n - 1)) : 0 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: page.n > 1 ? (max * i) / (page.n - 1) : 0, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="see-it-title" className="container mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:py-16">
      <h2 id="see-it-title" className="text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[34px]">See It, Shop It</h2>
      <p className="mt-2 text-[15px] text-muted-foreground">Our favorite products, brought to life.</p>

      <ul
        ref={track}
        onScroll={update}
        className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none] lg:gap-6 [&::-webkit-scrollbar]:hidden"
      >
        {homeProductVideos.map((item) => (
          <li key={item.slug} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[calc((100%-6rem)/5)]">
            <Link to={`/product/${item.slug}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-secondary">
                <Media item={item} />
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-background p-3 transition-colors duration-200 group-hover:border-foreground/30">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-background">
                  <ProductImage src={item.image} alt="" size="thumb" loading="lazy" imgClassName="h-full w-full object-contain" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[12px] text-muted-foreground">Party Planet</span>
                  <span className="block text-[14px] text-foreground">${item.price.toFixed(2)}</span>
                  <span className="block truncate text-[14px] font-semibold text-foreground">{item.name}</span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {page.n > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous products" onClick={() => go(Math.max(0, page.i - 1))} disabled={page.i === 0} className="p-1 text-foreground disabled:opacity-35">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: page.n }).map((_, i) => (
              <button key={i} type="button" aria-label={`Go to page ${i + 1}`} onClick={() => go(i)}
                className={`h-2 rounded-full transition-all duration-300 ${i === page.i ? "w-8 bg-foreground" : "w-2 bg-foreground/25"}`} />
            ))}
          </div>
          <button type="button" aria-label="Next products" onClick={() => go(Math.min(page.n - 1, page.i + 1))} disabled={page.i === page.n - 1} className="p-1 text-foreground disabled:opacity-35">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
};

export default ProductVideoShowcase;
