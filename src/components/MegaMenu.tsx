import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronRight, Home, Menu, X } from "lucide-react";
import {
  CATEGORIES,
  type CategoryNode,
  categoryHref,
  getCategoryPath,
} from "@/config/categories";
import { getCategoryMeta } from "@/config/categoryMeta";
import MegaMenuPromoCarousel from "@/components/MegaMenuPromoCarousel";
import MegaMenuRecommended from "@/components/MegaMenuRecommended";

/**
 * Compact, scannable mega menu.
 *
 * Design principles for v3:
 * - Fits in 560px height — never requires the menu itself to scroll.
 * - Each sub-group shows max 5 items + "View all" — fast to scan.
 * - Right featured card is narrow (220px) so center panel breathes.
 * - Hover delays prevent accidental category switches when sweeping.
 */
const MegaMenu = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const [focusedSlug, setFocusedSlug] = useState<string>(CATEGORIES[0].slug);
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const hoverTimer = useRef<number | null>(null);

  // Hover-intent: small delay before switching the focused rail item
  // prevents accidental category switches when the cursor sweeps across.
  const scheduleFocus = useCallback((slug: string) => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setFocusedSlug(slug), 90);
  }, []);
  const cancelScheduledFocus = useCallback(() => {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  }, []);
  useEffect(() => () => cancelScheduledFocus(), [cancelScheduledFocus]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Auto-focus the panel on open so global key handlers route here.
  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  const trail = useMemo(() => getCategoryPath(focusedSlug), [focusedSlug]);
  const topLevelSlug = trail[0]?.slug ?? CATEGORIES[0].slug;
  const focused = trail[trail.length - 1] ?? CATEGORIES[0];
  const hasChildren = (focused.children?.length ?? 0) > 0;
  const meta = getCategoryMeta(topLevelSlug);

  // Arrow-key navigation across the left rail + drill-in/out with ←/→.
  const onPanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const inRail = target.closest("[data-mm-rail-item]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!inRail) return;
      e.preventDefault();
      const idx = CATEGORIES.findIndex((c) => c.slug === topLevelSlug);
      const next =
        e.key === "ArrowDown"
          ? (idx + 1) % CATEGORIES.length
          : (idx - 1 + CATEGORIES.length) % CATEGORIES.length;
      const slug = CATEGORIES[next].slug;
      setFocusedSlug(slug);
      requestAnimationFrame(() => {
        panelRef.current
          ?.querySelector<HTMLElement>(`[data-mm-rail-item="${slug}"]`)
          ?.focus();
      });
    } else if (e.key === "ArrowRight" && inRail) {
      e.preventDefault();
      panelRef.current
        ?.querySelector<HTMLElement>("[data-mm-sublink]")
        ?.focus();
    } else if (e.key === "ArrowLeft" && !inRail && target.closest("[data-mm-sublink]")) {
      e.preventDefault();
      panelRef.current
        ?.querySelector<HTMLElement>(`[data-mm-rail-item="${topLevelSlug}"]`)
        ?.focus();
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close categories menu"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-foreground/25 backdrop-blur-[2px] animate-in fade-in duration-150"
      />

      <div
        role="dialog"
        aria-label="All categories"
        ref={panelRef}
        tabIndex={-1}
        onKeyDown={onPanelKeyDown}
        className="absolute left-0 right-0 top-full z-50 mx-auto mt-2 max-w-[1200px] px-4 md:px-6"
      >
        <div className="rounded-2xl border border-header-border/70 bg-header shadow-[0_20px_50px_-12px_hsl(var(--foreground)/0.25)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-[200px_1fr_220px] h-[520px]">
            {/* ===== Left: icon rail ===== */}
            <nav
              aria-label="Top-level categories"
              className="border-r border-header-border/60 bg-sage-soft/15 overflow-y-auto py-1.5"
              onMouseLeave={cancelScheduledFocus}
            >
              {CATEGORIES.map((cat) => {
                const isActive = cat.slug === topLevelSlug;
                const m = getCategoryMeta(cat.slug);
                const Icon = m.icon;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    data-mm-rail-item={cat.slug}
                    onMouseEnter={() => scheduleFocus(cat.slug)}
                    onFocus={() => setFocusedSlug(cat.slug)}
                    onClick={() => setFocusedSlug(cat.slug)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        navigate(categoryHref(cat.slug));
                        onClose();
                      }
                    }}
                    className={[
                      "group flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-100 border-l-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-inset",
                      isActive
                        ? "bg-background border-sage"
                        : "border-transparent hover:bg-background/60",
                    ].join(" ")}
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `hsl(${m.accent})` }}
                    >
                      <Icon className="h-3.5 w-3.5 text-foreground" strokeWidth={2.25} />
                    </span>
                    <span
                      className={[
                        "flex-1 min-w-0 text-[13px] truncate",
                        isActive ? "font-semibold text-foreground" : "font-medium text-foreground/80",
                      ].join(" ")}
                    >
                      {cat.name}
                    </span>
                    {isActive && <ChevronRight className="h-3.5 w-3.5 text-sage shrink-0" />}
                  </button>
                );
              })}
            </nav>

            {/* ===== Middle: sub-categories ===== */}
            <div key={focusedSlug} className="flex flex-col overflow-hidden animate-in fade-in duration-150">
              {/* Sticky header */}
              <div className="px-6 pt-5 pb-4 border-b border-header-border/40">
                {/* Breadcrumbs only show when drilled in */}
                {trail.length > 1 && (
                  <nav
                    aria-label="Category breadcrumbs"
                    className="mb-1.5 flex flex-wrap items-center gap-0.5 text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => setFocusedSlug(CATEGORIES[0].slug)}
                      className="inline-flex items-center rounded p-0.5 text-header-muted hover:text-foreground transition-colors"
                      aria-label="Reset"
                    >
                      <Home className="h-3 w-3" />
                    </button>
                    {trail.map((n, i) => {
                      const isLast = i === trail.length - 1;
                      return (
                        <span key={n.slug} className="flex items-center gap-0.5">
                          <ChevronRight className="h-3 w-3 text-header-muted/50" />
                          {isLast ? (
                            <span className="px-1 font-semibold text-foreground">{n.name}</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setFocusedSlug(n.slug)}
                              className="rounded px-1 text-header-muted hover:text-foreground transition-colors"
                            >
                              {n.name}
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </nav>
                )}

                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-bold tracking-tight text-foreground leading-snug">
                      {focused.name}
                    </h2>
                    <p className="text-xs text-header-muted leading-snug mt-1 truncate">
                      {focused.description ?? meta.tagline}
                    </p>
                  </div>
                  <Link
                    to={categoryHref(focused.slug)}
                    onClick={onClose}
                    className="group inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1.5 text-[11px] font-semibold text-background hover:bg-sage hover:text-sage-foreground transition-colors whitespace-nowrap shrink-0"
                  >
                    Shop all
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>

              {/* Scrollable content area */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
                {trail.length === 1 && (
                  <MegaMenuRecommended onNavigate={onClose} />
                )}

                {hasChildren ? (
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-7 items-start">
                    {focused.children!.map((sub) => (
                      <SubColumn
                        key={sub.slug}
                        node={sub}
                        onDrillIn={setFocusedSlug}
                        onNavigate={onClose}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-header-border bg-sage-soft/15 p-6 text-center">
                    <p className="text-xs text-header-muted">
                      Click <span className="font-semibold text-foreground">Shop all</span> to browse {focused.name}.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ===== Right: compact promo carousel ===== */}
            <aside className="hidden lg:block border-l border-header-border/60 p-4">
              <MegaMenuPromoCarousel onNavigate={onClose} />
            </aside>
          </div>

          {/* Footer strip with close hint */}
          <div className="flex items-center justify-between border-t border-header-border/60 bg-sage-soft/10 px-6 py-2 text-[11px] text-header-muted">
            <span>
              Press <kbd className="rounded border border-header-border bg-background px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd> to close
            </span>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 hover:bg-background hover:text-foreground transition-colors"
            >
              <X className="h-3 w-3" />
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

/**
 * Compact sub-category column. Shows max 5 items inline + "View all (N)"
 * when there are more — keeps the panel scannable.
 */
const SubColumn = ({
  node,
  onDrillIn,
  onNavigate,
}: {
  node: CategoryNode;
  onDrillIn: (slug: string) => void;
  onNavigate: () => void;
}) => {
  const VISIBLE = 5;
  const children = node.children ?? [];
  const visible = children.slice(0, VISIBLE);
  const overflow = children.length - VISIBLE;
  const hasGrandchildren = !!children.some((c) => (c.children?.length ?? 0) > 0);

  return (
    <div className="min-w-0">
      {/* Group title — more separation from items below */}
      <Link
        to={categoryHref(node.slug)}
        onClick={onNavigate}
        className="block pb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-foreground hover:text-sage transition-colors"
      >
        {node.name}
      </Link>

      {visible.length > 0 && (
        <ul className="space-y-1">
          {visible.map((leaf) => {
            const leafHasKids = (leaf.children?.length ?? 0) > 0;
            return (
              <li key={leaf.slug}>
                {/* Single hoverable row — chevron reserves space so nothing
                    shifts on hover, killing the flicker. */}
                <Link
                  to={categoryHref(leaf.slug)}
                  data-mm-sublink
                  onClick={(e) => {
                    if (leafHasKids && (e.metaKey || e.ctrlKey)) return;
                    onNavigate();
                  }}
                  className="group/row flex items-center justify-between gap-2 -mx-1 rounded-md px-1 py-1 text-[13px] leading-snug text-header-muted hover:text-foreground hover:bg-sage-soft/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:bg-sage-soft/40 focus-visible:text-foreground transition-colors"
                >
                  <span className="flex-1 min-w-0 truncate">{leaf.name}</span>
                  {leafHasKids && (
                    <ChevronRight
                      className="h-3 w-3 shrink-0 text-header-muted/0 group-hover/row:text-header-muted transition-colors"
                      aria-hidden
                    />
                  )}
                </Link>
              </li>
            );
          })}
          {(overflow > 0 || hasGrandchildren) && (
            <li className="pt-1.5">
              <button
                type="button"
                onClick={() => onDrillIn(node.slug)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-sage hover:underline"
              >
                {overflow > 0 ? `View all ${children.length}` : "Browse"}
                <ChevronRight className="h-3 w-3" />
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

/** Trigger button + menu, all in one. */
export const AllCategoriesButton = () => {
  const [open, setOpen] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const scheduleOpen = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (openTimer.current) window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setOpen(true), 120);
  };
  const scheduleClose = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 200);
  };
  useEffect(
    () => () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    },
    [],
  );
  return (
    <div
      className="relative"
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={[
          "hidden lg:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition-all whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2",
          open
            ? "bg-foreground text-background"
            : "bg-sage text-sage-foreground hover:opacity-90",
        ].join(" ")}
      >
        <Menu className="h-4 w-4" />
        All Categories
      </button>
      <MegaMenu open={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default MegaMenu;
