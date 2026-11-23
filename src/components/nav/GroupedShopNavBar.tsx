import "./GroupedShopNavBar.css";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronDown, ClipboardList, type LucideIcon } from "lucide-react";

import { ProductImage } from "@/components/shop/ProductImage";
import { colorSwatchBackground, isLightSwatch } from "@/components/nav/icons/colorSwatch";
import { useNavMenu } from "@/lib/nav/useNavMenu";
import { NAV_BAR_LINKS, type NavDepartment } from "@/config/nav-menu";

/**
 * Desktop shop navigation with a full-width mega menu.
 *
 * - Department labels are links to their category page; the chevron (and
 *   hover) opens the panel, so clicking a label never fights the menu.
 * - ONE panel surface stays mounted. Opening/closing only animates opacity
 *   and a small translate, so the header and page never shift.
 * - Open has a short intent delay and close a grace delay; an invisible
 *   bridge covers the gap so diagonal mouse travel keeps the menu open.
 * - Keyboard: chevron Enter/Space/ArrowDown opens and focuses the first link,
 *   Arrow Left/Right moves between departments, Escape closes and returns focus.
 */

/** Small icon per bar button; the bar links are static pages, not categories. */
const BAR_LINK_ICONS: Record<string, LucideIcon> = {
  "/balloon-book": BookOpen,
  "/balloon-menu": ClipboardList,
};

const OPEN_DELAY = 110;
const CLOSE_DELAY = 220;
const OPEN_MS = 180;
const CLOSE_MS = 140;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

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

export const GroupedShopNavBar = () => {
  const departments = useNavMenu();
  const reducedMotion = usePrefersReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);
  // Last shown department stays rendered while the panel fades out.
  const [shownId, setShownId] = useState<string | null>(null);
  const [maxHeight, setMaxHeight] = useState<number | null>(null);

  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const focusFirstOnOpen = useRef(false);
  const navRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const chevronRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const labelRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const panelId = useId();

  const isOpen = openId !== null;
  const shown = departments.find((d) => d.id === shownId) ?? null;

  const clearTimers = useCallback(() => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const openNow = useCallback(
    (id: string) => {
      clearTimers();
      setOpenId(id);
      setShownId(id);
    },
    [clearTimers],
  );

  const scheduleOpen = useCallback(
    (id: string) => {
      clearTimers();
      // Already open: switch at once so moving across the bar feels continuous.
      if (openId) {
        if (openId !== id) openNow(id);
        return;
      }
      openTimer.current = window.setTimeout(() => openNow(id), OPEN_DELAY);
    },
    [clearTimers, openId, openNow],
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpenId(null), CLOSE_DELAY);
  }, [clearTimers]);

  const closeNow = useCallback(() => {
    clearTimers();
    setOpenId(null);
  }, [clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Keep the panel inside the viewport wherever the sticky header sits.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const node = panelRef.current;
      if (!node) return;
      const top = node.getBoundingClientRect().top;
      setMaxHeight(Math.max(260, window.innerHeight - top - 12));
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [isOpen]);

  // Keyboard-opened menus move focus to their first link.
  useEffect(() => {
    if (!openId || !focusFirstOnOpen.current) return;
    focusFirstOnOpen.current = false;
    const id = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [openId]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const id = openId;
      closeNow();
      chevronRefs.current.get(id)?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (navRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      closeNow();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [openId, closeNow]);

  const moveFocus = (id: string, delta: number) => {
    const i = departments.findIndex((d) => d.id === id);
    const next = departments[(i + delta + departments.length) % departments.length];
    if (next) labelRefs.current.get(next.id)?.focus();
  };

  const onChevronKey = (event: React.KeyboardEvent, id: string) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      focusFirstOnOpen.current = true;
      openNow(id);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(id, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      labelRefs.current.get(id)?.focus();
    }
  };

  const onLabelKey = (event: React.KeyboardEvent, id: string) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      chevronRefs.current.get(id)?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(id, -1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      focusFirstOnOpen.current = true;
      openNow(id);
    }
  };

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
      aria-label="Shop departments"
      className="pp-shop-nav hidden w-full items-center justify-center lg:flex"
      onMouseEnter={clearTimers}
      onMouseLeave={scheduleClose}
    >
      <ul className="pp-nav-list flex min-w-0 items-center justify-center">
        {departments.map((dept) => {
          const open = openId === dept.id;
          return (
            <li
              key={dept.id}
              className="pp-nav-item"
              data-open={open}
              onMouseEnter={() => scheduleOpen(dept.id)}
            >
              <Link
                ref={(el) => {
                  if (el) labelRefs.current.set(dept.id, el);
                  else labelRefs.current.delete(dept.id);
                }}
                to={dept.href}
                className="pp-nav-trigger"
                onClick={closeNow}
                onKeyDown={(e) => onLabelKey(e, dept.id)}
              >
                {dept.label}
              </Link>
              <button
                ref={(el) => {
                  if (el) chevronRefs.current.set(dept.id, el);
                  else chevronRefs.current.delete(dept.id);
                }}
                type="button"
                className="pp-nav-chevron"
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={`${open ? "Hide" : "Show"} ${dept.label} menu`}
                onClick={() => (open ? closeNow() : openNow(dept.id))}
                onKeyDown={(e) => onChevronKey(e, dept.id)}
              >
                <ChevronDown aria-hidden="true" strokeWidth={1.75} />
              </button>
            </li>
          );
        })}
      </ul>

      {/* Balloon Book / Balloon Menu: plain buttons in the bar, not menu items. */}
      <ul className="pp-nav-bar-links flex shrink-0 items-center" role="list">
        {NAV_BAR_LINKS.map((link) => {
          const Icon = BAR_LINK_ICONS[link.href] ?? ArrowRight;
          return (
            <li key={link.href}>
              <Link to={link.href} className="pp-nav-bar-link" onClick={closeNow}>
                <Icon aria-hidden="true" strokeWidth={1.75} />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div
        className="pp-mega-anchor"
        style={{ pointerEvents: isOpen ? "auto" : "none" }}
        onMouseEnter={clearTimers}
        onMouseLeave={scheduleClose}
      >
        <div aria-hidden="true" className="pp-mega-bridge" />
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-label={shown ? `${shown.label} menu` : undefined}
          aria-hidden={!isOpen}
          className="pp-mega-panel"
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && (panelRef.current?.contains(next) || navRef.current?.contains(next))) return;
            if (next) closeNow();
          }}
          style={{
            maxHeight: maxHeight ?? undefined,
            opacity: isOpen ? 1 : 0,
            transform: reducedMotion || isOpen ? "none" : "translate3d(0,-4px,0)",
            visibility: isOpen ? "visible" : "hidden",
            transition,
          }}
        >
          {shown && <MegaPanelBody key={shown.id} dept={shown} onPick={closeNow} />}
        </div>
      </div>
    </nav>
  );
};

function MegaPanelBody({ dept, onPick }: { dept: NavDepartment; onPick: () => void }) {
  return (
    <div className="pp-mega">
      <div className="pp-mega-top">
        <Link to={dept.viewAll.href} onClick={onPick} className="pp-mega-viewall">
          {dept.viewAll.label}
          <ArrowRight aria-hidden="true" strokeWidth={1.75} />
        </Link>
        {dept.alsoViewAll.map((link) => (
          <Link key={link.href} to={link.href} onClick={onPick} className="pp-mega-viewall">
            {link.label}
            <ArrowRight aria-hidden="true" strokeWidth={1.75} />
          </Link>
        ))}
      </div>

      <div className="pp-mega-body" data-feature={Boolean(dept.feature)}>
        {dept.swatches ? (
          <div className="pp-mega-swatch-wrap">
            <p className="pp-mega-heading">{dept.swatches.heading}</p>
            <p className="pp-mega-note">{dept.swatches.note}</p>
            <ul className="pp-mega-swatches" role="list">
              {dept.swatches.colors.map((c) => (
                <li key={c.slug}>
                  <Link to={c.href} onClick={onPick} className="pp-mega-swatch">
                    <span
                      aria-hidden="true"
                      className="pp-mega-swatch-dot"
                      data-light={isLightSwatch(c.slug)}
                      style={{ background: colorSwatchBackground(c.slug) ?? undefined }}
                    />
                    <span>{c.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div
            className="pp-mega-cols"
            style={{ gridTemplateColumns: `repeat(${Math.max(dept.columns.length, 1)}, minmax(0, 1fr))` }}
          >
            {dept.columns.map((column, ci) => (
              <div key={ci} className="pp-mega-col">
                {column.map((group) => (
                  <section key={group.heading} className="pp-mega-group">
                    <p className="pp-mega-heading">{group.heading}</p>
                    <ul role="list">
                      {group.links.map((link) => (
                        <li key={link.href + link.label}>
                          <Link to={link.href} onClick={onPick} className="pp-mega-link">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                      {group.more && (
                        <li>
                          <Link to={group.more.href} onClick={onPick} className="pp-mega-link" data-more="true">
                            {group.more.label}
                          </Link>
                        </li>
                      )}
                    </ul>
                  </section>
                ))}
              </div>
            ))}
          </div>
        )}

        {dept.feature && (
          <Link to={dept.feature.href} onClick={onPick} className="pp-mega-feature">
            <span className="pp-mega-feature-img">
              <ProductImage
                src={dept.feature.image}
                alt={dept.feature.alt}
                className="h-full w-full"
                imgClassName="h-full w-full object-contain p-4"
                loading="lazy"
              />
            </span>
            <span className="pp-mega-feature-title">{dept.feature.title}</span>
            <span className="pp-mega-feature-body">{dept.feature.body}</span>
            <span className="pp-mega-feature-cta">
              {dept.feature.cta}
              <ArrowRight aria-hidden="true" strokeWidth={1.75} />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

export default GroupedShopNavBar;
