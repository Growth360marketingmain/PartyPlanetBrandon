import { useEffect, useRef } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";

// Responsive next-gen variants (AVIF/WebP/JPEG) via vite-imagetools.
// Carousel cards are 280–360px wide, so we generate 320/480/720 for 1x/2x screens.
import arch from "@/assets/work/balloon-arch-pastel.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import sage from "@/assets/work/balloon-wall-sage.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import babyShower from "@/assets/work/balloon-baby-shower.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import blackGold from "@/assets/work/balloon-black-gold.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import { Picture, normalizePictureSource, type PictureInput } from "@/components/ui/Picture";

/**
 * "Our Work" — editorial header + an always-on, continuously scrolling
 * carousel of Instagram posts. The `posts` array below is the single
 * source of truth — swap it for a live Instagram Graph API feed later
 * without touching the layout.
 */

type InstagramPost = {
  src: PictureInput;
  caption: string;
};

const INSTAGRAM_HANDLE = "partyplanetbrandon";
const INSTAGRAM_URL = "https://www.instagram.com/partyplanetbrandon/?hl=en";

const posts: InstagramPost[] = [
  { src: arch,       caption: "Pink & gold arch for Sofia's big day ✨",           },
  { src: rainbow,    caption: "Rainbow garland install — kids loved it 🌈",        },
  { src: blackGold,  caption: "Milestone 30 in black & gold 🖤",                   },
  { src: sage,       caption: "Sage + terracotta organic wall 🌿",                 },
  { src: babyShower, caption: "Soft pastel shower for baby Quinn 🍼",              },
  { src: bouquet,    caption: "Helium bouquet delivered across the bay 🎈",        },
  { src: arch,       caption: "Garden ceremony arch — peach + cream 🌸",           },
  { src: blackGold,  caption: "Corporate launch backdrop ✨",                       },
];

/** Duplicate the array so the marquee loops seamlessly. */
const loop = [...posts, ...posts];

const formatCount = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;

export function WorkShowcase() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const pauseUntilRef = useRef<number>(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const movedRef = useRef(false);

  // Auto-scroll loop with seamless wrap-around. Pauses while the user
  // touches/drags/hovers/wheels, then resumes after a short idle window.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    if (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const SPEED = 0.04; // px per ms — slow, smooth continuous drift
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (now > pauseUntilRef.current && !draggingRef.current) {
        const half = el.scrollWidth / 2;
        let next = el.scrollLeft + dt * SPEED;
        if (next >= half) next -= half;
        el.scrollLeft = next;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const pause = (ms = 1800) => {
      pauseUntilRef.current = performance.now() + ms;
    };

    // Keep the scroll position within the first copy so the loop is seamless.
    const onScroll = () => {
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) el.scrollLeft -= half;
      else if (el.scrollLeft < 0) el.scrollLeft += half;
    };

    const onWheel = () => pause(1800);
    const onPointerEnter = () => pause(1_000_000); // effectively pause while hovered
    const onPointerLeave = () => pause(400);

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Mouse drag-to-scroll (desktop). Touch already scrolls natively via
  // overflow-x: auto + -webkit-overflow-scrolling: touch.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    draggingRef.current = true;
    movedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 4) movedRef.current = true;
    el.scrollLeft = dragStartScrollRef.current - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    pauseUntilRef.current = performance.now() + 1500;
    try { scrollerRef.current?.releasePointerCapture(e.pointerId); } catch {}
  };
  // Suppress click after a real drag so cards don't open mid-swipe.
  const onClickCapture = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      movedRef.current = false;
    }
  };

  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative overflow-hidden bg-background"
    >
      {/* Header */}
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-10 md:px-6 md:pt-14">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] text-muted-foreground">@{INSTAGRAM_HANDLE}</p>
            <h2
              id="our-work-heading"
              className="text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px] md:text-[28px]"
            >
              Our balloon work
            </h2>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            <Instagram className="h-4 w-4" aria-hidden />
            <span>Follow on Instagram</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </div>

      {/* Carousel */}
      <div
        className="relative mt-6 pb-6 md:mt-8 md:pb-8"
        role="region"
        aria-label="Instagram feed carousel"
      >
        <div
          ref={scrollerRef}
          className="ig-scroller cursor-grab active:cursor-grabbing select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
        >
          <ul className="flex w-max items-stretch gap-4 px-4 sm:gap-5 md:px-6">
            {loop.map((post, i) => {
              const isClone = i >= posts.length;
              return (
              <li
                key={`${normalizePictureSource(post.src).img.src}-${i}`}
                className="relative w-[280px] shrink-0 snap-start sm:w-[300px] md:w-[340px] lg:w-[360px]"
                aria-hidden={isClone ? true : undefined}
                {...(isClone ? { inert: "" as unknown as undefined } : {})}
              >
                <div
                  draggable={false}
                  className="group/card relative block h-[340px] overflow-hidden rounded-xl bg-secondary md:h-[380px]"
                >
                  <div className="absolute inset-0 overflow-hidden bg-foreground/5">
                    <Picture
                      source={post.src}
                      alt={post.caption}
                      sizes="(min-width: 1024px) 360px, (min-width: 640px) 300px, 280px"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      pictureClassName="block h-full w-full"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
                    />
                  </div>

                  {/* Gradient overlay */}
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 transition-opacity duration-300 group-hover/card:opacity-90"
                  />

                  {/* Bottom content */}
                  <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-6 text-background md:p-8">
                    <div className="transform translate-y-2 transition-transform duration-300 group-hover/card:translate-y-0">
                      <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
                        <Instagram className="h-3.5 w-3.5" />
                        @{INSTAGRAM_HANDLE}
                      </p>
                      <p className="line-clamp-2 text-[16px] font-semibold leading-snug md:text-[17px]">
                        {post.caption}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default WorkShowcase;
