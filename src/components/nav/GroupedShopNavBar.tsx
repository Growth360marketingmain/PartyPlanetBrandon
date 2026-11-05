import "./GroupedShopNavBar.css";
import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardList,
} from "lucide-react";

import { accentForHub, HUB_NAV_IMAGES, type HubAccent } from "@/lib/nav/hubIcons";
import { categoryIcon } from "@/components/nav/icons/categoryIconRegistry";
import { colorSwatchBackground, isLightSwatch } from "@/components/nav/icons/colorSwatch";
import { decodeEntities } from "@/lib/woo/decodeEntities";
import { proxifyImageUrl, imageFallbackUrl } from "@/lib/image-proxy";
import { supabase } from "@/integrations/supabase/client";
import {
  useLiveWooCategories,
  type LiveWooNode,
} from "@/lib/woo/useLiveWooCategories";

type PreviewProduct = {
  id: number;
  slug: string;
  name: string;
  price: number;
  salePrice: number | null;
  image: string;
};

/** A few real, in-stock products from a category, for mega-menu previews. */
function useCategoryPreviewProducts(categorySlug: string | null) {
  const [products, setProducts] = useState<PreviewProduct[]>([]);

  useEffect(() => {
    if (!categorySlug) {
      setProducts([]);
      return;
    }
    let cancelled = false;
    supabase
      .from("v_storefront_products")
      .select("woo_id, slug, name, price, sale_price, on_sale, main_image_url")
      .contains("category_slugs", [categorySlug])
      .neq("stock_status", "outofstock")
      .not("main_image_url", "is", null)
      .order("woo_id", { ascending: false })
      .limit(4)
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        setProducts(
          data
            .filter((r) => r.main_image_url)
            .map((r) => ({
              id: r.woo_id,
              slug: r.slug,
              name: decodeEntities(r.name ?? ""),
              price: Number(r.price ?? 0),
              salePrice: r.on_sale && r.sale_price != null ? Number(r.sale_price) : null,
              image: r.main_image_url as string,
            })),
        );
      });
    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  return products;
}

/**
 * Premium desktop shop navigation (Shopify-style persistent mega menu).
 *
 * Architecture notes:
 * - ONE mega-menu surface is mounted for the lifetime of the header. It is never
 *   conditionally rendered. Open/close is purely opacity + transform +
 *   pointer-events + visibility, so there is no mount/unmount churn on hover.
 * - The panel is absolutely positioned against the nav (`top: 100%`), so it is
 *   physically attached to the header. No fixed-position math, no scroll/resize
 *   listeners, no per-hover `setState` for coordinates -> no repositioning jump.
 * - Switching hubs cross-fades two stacked content layers inside the same
 *   container; the container height animates between measured heights instead of
 *   snapping.
 * - A padded hover bridge sits between the trigger row and the card so diagonal
 *   cursor movement never triggers a mouseleave.
 */

const OPEN_DELAY = 120;
const CLOSE_DELAY = 240;
const OPEN_MS = 200;
const CLOSE_MS = 160;
const SWAP_MS = 180;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const BRIDGE_PX = 16;
const MAX_TOP_HUBS = 8;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

const HIDDEN_SLUGS = new Set([
  "uncategorized",
  "latex-balloons-builder",
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "balloon-weights-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
]);

const categoryHref = (...slugs: string[]) => `/shop/${slugs.join("/")}`;

function cleanName(value: string) {
  return decodeEntities(value);
}

function isPublicNode(node: LiveWooNode) {
  return !HIDDEN_SLUGS.has(node.slug.toLowerCase());
}

function isPublicHub(hub: LiveWooNode) {
  return isPublicNode(hub) && (hub.descendant_product_count > 0 || hub.children.length > 0);
}

function formatCount(count: number) {
  if (!count || count <= 0) return null;
  if (count > 999) return "999+";
  return String(count);
}

export const GroupedShopNavBar = () => {
  const { tree, loading, error } = useLiveWooCategories();
  const reducedMotion = usePrefersReducedMotion();

  // `openSlug` is the only hover-driven state. It updates at most once per
  // intent (never on raw mouse movement).
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  // Content layers: `activeSlug` is what the panel currently shows, and
  // `outgoingSlug` is the previous hub fading out during a swap.
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [outgoingSlug, setOutgoingSlug] = useState<string | null>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  // Space between the panel's top edge and the bottom of the viewport. The
  // nav can sit anywhere vertically (announcement bar, sticky header, scroll
  // position), so a fixed `100vh - Xpx` clamp cut categories off the bottom.
  const [availableHeight, setAvailableHeight] = useState<number | null>(null);

  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const swapTimer = useRef<number | null>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const navRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const activeLayerRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();

  const hubs = useMemo(() => tree.filter(isPublicHub).slice(0, MAX_TOP_HUBS), [tree]);

  const hubBySlug = useMemo(() => {
    const map = new Map<string, LiveWooNode>();
    for (const hub of hubs) map.set(hub.slug, hub);
    return map;
  }, [hubs]);

  const activeHub = activeSlug ? hubBySlug.get(activeSlug) ?? null : null;
  const outgoingHub = outgoingSlug ? hubBySlug.get(outgoingSlug) ?? null : null;
  const isOpen = Boolean(openSlug && hubBySlug.has(openSlug));

  const clearTimers = useCallback(() => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const openMenu = useCallback(
    (slug: string) => {
      clearTimers();
      setOpenSlug((current) => (current === slug ? current : slug));
    },
    [clearTimers]
  );

  const scheduleOpen = useCallback(
    (slug: string) => {
      clearTimers();
      // Already open -> switch immediately so horizontal travel across the nav
      // reads as one continuous surface.
      if (openSlug) {
        if (openSlug !== slug) setOpenSlug(slug);
        return;
      }
      openTimer.current = window.setTimeout(() => setOpenSlug(slug), OPEN_DELAY);
    },
    [clearTimers, openSlug]
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), CLOSE_DELAY);
  }, [clearTimers]);

  const closeNow = useCallback(() => {
    clearTimers();
    setOpenSlug(null);
  }, [clearTimers]);

  // Drive the content layers from `openSlug`. On close we intentionally keep the
  // last hub mounted so the panel fades out with its content intact.
  useEffect(() => {
    if (!openSlug) return;
    setActiveSlug((current) => {
      if (current === openSlug) return current;
      if (current) {
        setOutgoingSlug(current);
        if (swapTimer.current) window.clearTimeout(swapTimer.current);
        swapTimer.current = window.setTimeout(() => setOutgoingSlug(null), SWAP_MS);
      }
      return openSlug;
    });
  }, [openSlug]);

  // Measure the active layer so the container height animates instead of
  // snapping between hubs with different content lengths.
  useLayoutEffect(() => {
    const node = activeLayerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      const next = node.offsetHeight;
      setPanelHeight((prev) => (prev !== null && Math.abs(prev - next) < 1 ? prev : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeSlug]);

  // Keep the panel inside the viewport no matter where the header sits.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const node = panelRef.current;
      if (!node) return;
      const top = node.getBoundingClientRect().top;
      setAvailableHeight(Math.max(280, window.innerHeight - top - 16));
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [isOpen, activeSlug]);

  // Returning focus after Escape must not reopen the panel via onFocus.
  const suppressFocusOpen = useRef(false);
  const focusHub = (slug: string, keepClosed = false) => {
    suppressFocusOpen.current = keepClosed;
    triggerRefs.current.get(slug)?.focus();
    suppressFocusOpen.current = false;
  };

  const handleTriggerKey = (event: React.KeyboardEvent, slug: string) => {
    const index = hubs.findIndex((h) => h.slug === slug);
    if (index === -1) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusHub(hubs[(index + 1) % hubs.length].slug);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusHub(hubs[(index - 1 + hubs.length) % hubs.length].slug);
    } else if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu(slug);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusHub(hubs[0].slug);
    } else if (event.key === "End") {
      event.preventDefault();
      focusHub(hubs[hubs.length - 1].slug);
    }
  };

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      if (swapTimer.current) window.clearTimeout(swapTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!openSlug) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const slug = openSlug;
      closeNow();
      window.setTimeout(() => focusHub(slug, true), 0);
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (navRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      closeNow();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openSlug, closeNow]);

  const transition = reducedMotion
    ? "none"
    : [
        `opacity ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`,
        `transform ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`,
        `visibility 0s linear ${isOpen ? 0 : CLOSE_MS}ms`,
      ].join(", ");

  return (
    <nav
      ref={navRef}
      aria-label="Shop categories"
      className="pp-shop-nav relative hidden w-full items-center justify-center lg:flex"
      onMouseEnter={clearTimers}
      onMouseLeave={scheduleClose}
    >
      {/* Soft scrim behind the panel — never intercepts pointer events. */}
      <div
        aria-hidden="true"
        style={{
          opacity: isOpen ? 1 : 0,
          transition: reducedMotion ? "none" : `opacity ${isOpen ? OPEN_MS : CLOSE_MS}ms ${EASE}`,
        }}
        className="pointer-events-none fixed inset-0 z-[9990] bg-foreground/[0.04]"
      />

      <ul
        aria-label="Shop categories"
        className="pp-nav-list flex min-w-0 items-center justify-center"
      >
        {loading && hubs.length === 0 && <NavStatusItem label="Loading catalog..." />}

        {!loading && hubs.length === 0 && (
          <NavStatusItem label={error ?? "Catalog coming soon"} />
        )}

        {hubs.map((hub, index) => (
          <HubTrigger
            key={hub.slug}
            hub={hub}
            index={index}
            isOpen={openSlug === hub.slug}
            panelId={panelId}
            setRef={(element) => {
              if (element) triggerRefs.current.set(hub.slug, element);
              else triggerRefs.current.delete(hub.slug);
            }}
            onMouseEnter={() => scheduleOpen(hub.slug)}
            onFocus={() => {
              if (!suppressFocusOpen.current) openMenu(hub.slug);
            }}
            onKeyDown={(e) => handleTriggerKey(e, hub.slug)}
            onClick={() => {
              if (openSlug === hub.slug) closeNow();
              else openMenu(hub.slug);
            }}
          />
        ))}
      </ul>

      {/* Balloon Book / Balloon Menu — part of the centered main-bar group,
          directly after the category triggers. */}
      <StudioLinks />

      {/* ===== Persistent mega-menu surface (always mounted) ===== */}
      <div
        className="pp-nav-panel-anchor absolute inset-x-0 top-full z-[9999] px-6 pt-2"
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
      >
        {/* Invisible pointer bridge — no visible whitespace. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0"
          style={{ top: -BRIDGE_PX, height: BRIDGE_PX }}
        />
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-hidden={!isOpen}
          aria-label={activeHub ? cleanName(activeHub.name) : undefined}
          style={{
            maxHeight: availableHeight ?? undefined,
            opacity: isOpen ? 1 : 0,
            transform: reducedMotion
              ? "none"
              : isOpen
                ? "translate3d(0,0,0)"
                : "translate3d(0,-6px,0)",
            transformOrigin: "top center",
            visibility: isOpen ? "visible" : "hidden",
            transition,
            willChange: "opacity, transform",
            contain: "paint",
          }}
          className="pp-nav-panel relative overflow-hidden"
        >
          {/* Stacked content layers: identical grid cell, so a swap never moves
              anything horizontally and the height transition is the only motion. */}
          <div className="grid h-full">
            {outgoingHub && !reducedMotion && (
              <div
                key={`out-${outgoingHub.slug}`}
                aria-hidden="true"
                className="pointer-events-none col-start-1 row-start-1 overflow-hidden"
                style={{
                  animation: `nav-layer-out ${SWAP_MS}ms ${EASE} both`,
                }}
              >
                <HubPanelBody hub={outgoingHub} onClose={closeNow} />
              </div>
            )}

            {activeHub && (
              <div
                key={`in-${activeHub.slug}`}
                className="col-start-1 row-start-1 min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                style={{
                  maxHeight: availableHeight ?? undefined,
                  animation: reducedMotion ? undefined : `nav-layer-in ${SWAP_MS}ms ${EASE} both`,
                }}
              >
                <div ref={activeLayerRef}>
                  <HubPanelBody hub={activeHub} onClose={closeNow} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

function NavStatusItem({ label }: { label: string }) {
  return (
    <li className="flex items-center rounded-full bg-black/[0.025] px-4 py-2 text-[13px] font-semibold text-foreground/70">
      {label}
    </li>
  );
}

const HubTrigger = memo(function HubTrigger({
  hub,
  isOpen,
  index,
  panelId,
  setRef,
  onMouseEnter,
  onFocus,
  onKeyDown,
  onClick,
}: {
  hub: LiveWooNode;
  isOpen: boolean;
  index: number;
  panelId: string;
  setRef: (element: HTMLButtonElement | null) => void;
  onMouseEnter: () => void;
  onFocus: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onClick: () => void;
}) {
  const hasChildren = hub.children.some(isPublicNode);
  const decodedName = cleanName(hub.name);
  const accent: HubAccent = accentForHub(hub.slug, index);

  void accent;
  return (
    <li className="flex shrink-0">
      <button
        ref={setRef}
        type="button"
        onMouseEnter={onMouseEnter}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        onClick={onClick}
        aria-expanded={isOpen}
        aria-haspopup={hasChildren ? "true" : undefined}
        aria-controls={hasChildren ? panelId : undefined}
        data-open={isOpen}
        className="pp-nav-trigger"
      >
        <span>{decodedName}</span>
        {hasChildren && <ChevronDown aria-hidden="true" strokeWidth={1.75} />}
      </button>
    </li>
  );
});

export function StudioLinks() {
  return (
    <div className="pp-nav-ctas hidden shrink-0 items-center lg:flex">
      <NavCTA to="/balloon-book" label="Balloon Book" Icon={BookOpen} variant="secondary" />
      <NavCTA to="/balloon-menu" label="Balloon Menu" Icon={ClipboardList} variant="primary" />
    </div>
  );
}

function NavCTA({
  to,
  label,
  Icon,
  variant,
}: {
  to: string;
  label: string;
  Icon: typeof BookOpen;
  variant: "primary" | "secondary";
}) {
  return (
    <Link to={to} className="pp-nav-cta" data-variant={variant}>
      <Icon aria-hidden="true" strokeWidth={1.75} />
      <span>{label}</span>
    </Link>
  );
}

function HubPanelBody({ hub, onClose }: { hub: LiveWooNode; onClose: () => void }) {
  const items = useMemo(() => hub.children.filter(isPublicNode), [hub]);
  const MAX_ITEMS = 12;
  const shown = items.slice(0, MAX_ITEMS);
  const [activeSlug, setActiveSlug] = useState<string | null>(shown[0]?.slug ?? null);

  useEffect(() => {
    setActiveSlug(shown[0]?.slug ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub.slug]);

  const active = shown.find((i) => i.slug === activeSlug) ?? shown[0] ?? null;
  const accent = accentForHub(hub.slug);
  const heroImage = HUB_NAV_IMAGES[hub.slug.toLowerCase()];
  const isShopByColor = hub.slug.toLowerCase() === "shop-by-color";
  const activeChildren = active ? active.children.filter(isPublicNode).slice(0, 10) : [];
  const count = active ? formatCount(active.descendant_product_count) : null;
  const previews = useCategoryPreviewProducts(active?.slug ?? null);

  // Warm the browser cache for preview photos as soon as a category is
  // highlighted, so hovering down the list feels instant.
  useEffect(() => {
    for (const p of previews) {
      const src = proxifyImageUrl(p.image) ?? p.image;
      if (!src) continue;
      const img = new Image();
      img.src = src;
    }
  }, [previews]);

  return (
    <div className="pp-mega grid grid-cols-[minmax(260px,34%)_minmax(0,1fr)]">
      <ul className="pp-mega-list" role="list">
        {shown.map((item) => {
          const Icon = categoryIcon(item.slug);
          const swatchBg = isShopByColor ? colorSwatchBackground(item.slug) : null;
          const isActive = active?.slug === item.slug;
          return (
            <li key={item.slug}>
              <Link
                to={categoryHref(hub.slug, item.slug)}
                onClick={onClose}
                onMouseEnter={() => setActiveSlug(item.slug)}
                onFocus={() => setActiveSlug(item.slug)}
                data-active={isActive}
                className="pp-mega-item"
              >
                <span className="pp-mega-icon" aria-hidden="true">
                  {swatchBg ? (
                    <span
                      className="h-5 w-5 rounded-full"
                      style={{
                        background: swatchBg,
                        boxShadow: isLightSwatch(item.slug) ? "inset 0 0 0 1px rgba(0,0,0,0.12)" : undefined,
                      }}
                    />
                  ) : Icon ? (
                    <Icon strokeWidth={1.5} />
                  ) : (
                    <span className="text-[14px] font-semibold">
                      {cleanName(item.name).replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="pp-mega-label" title={cleanName(item.name)}>{cleanName(item.name)}</span>
                {formatCount(item.descendant_product_count) && (
                  <span className="pp-mega-count">{formatCount(item.descendant_product_count)}</span>
                )}
                <ChevronRight className="pp-mega-chevron" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
        {items.length > MAX_ITEMS && (
          <li>
            <Link to={categoryHref(hub.slug)} onClick={onClose} className="pp-mega-more">
              View all {cleanName(hub.name)}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </Link>
          </li>
        )}
      </ul>

      <div className="pp-mega-detail">
        {active ? (
          <>
            <p className="pp-mega-eyebrow">{cleanName(hub.name)}</p>
            <h3 className="pp-mega-title">{cleanName(active.name)}</h3>
            <p className="pp-mega-desc">
              {activeChildren.length > 0
                ? `${activeChildren
                    .slice(0, 3)
                    .map((c) => cleanName(c.name))
                    .join(", ")} and more to complete your celebration.`
                : `Everything you need in ${cleanName(active.name).toLowerCase()} to complete your celebration.`}
            </p>

            {previews.length > 0 ? (
              <ul className="pp-mega-products" role="list">
                {previews.map((p) => (
                  <li key={p.id}>
                    <Link to={`/product/${p.slug}`} onClick={onClose} className="pp-mega-product">
                      <span className="pp-mega-product-img">
                        <img
                          src={proxifyImageUrl(p.image) ?? p.image}
                          alt=""
                          loading="eager"
                          decoding="async"
                          onError={(e) => {
                            // Origin refused the browser request — retry via the WordPress.com CDN mirror.
                            const fallback = imageFallbackUrl(p.image);
                            if (fallback && e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                        />
                      </span>
                      <span className="pp-mega-product-name">{p.name}</span>
                      <span className="pp-mega-product-price">
                        {p.salePrice != null ? (
                          <>
                            <s>${p.price.toFixed(2)}</s> ${p.salePrice.toFixed(2)}
                          </>
                        ) : (
                          `$${p.price.toFixed(2)}`
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : activeChildren.length > 0 ? (
              <ul className="pp-mega-sub" role="list">
                {activeChildren.map((c) => (
                  <li key={c.slug}>
                    <Link to={categoryHref(hub.slug, active.slug, c.slug)} onClick={onClose}>
                      {cleanName(c.name)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div
                className="pp-mega-visual"
                style={{ background: `linear-gradient(150deg, ${accent.tint}, #ffffff 75%)` }}
                aria-hidden="true"
              >
                {heroImage && <img src={heroImage} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
              </div>
            )}

            <Link to={categoryHref(hub.slug, active.slug)} onClick={onClose} className="pp-mega-cta">
              Shop {cleanName(active.name)}
              {count && <span className="opacity-60">· {count}</span>}
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <Link to={categoryHref(hub.slug)} onClick={onClose} className="pp-mega-cta">
            Shop all {cleanName(hub.name)}
          </Link>
        )}
      </div>
    </div>
  );
}

export default GroupedShopNavBar;

