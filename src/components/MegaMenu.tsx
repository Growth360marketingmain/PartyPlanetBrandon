import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, Home, Menu, X } from "lucide-react";
import {
  CATEGORIES,
  type CategoryNode,
  categoryHref,
  getCategoryPath,
} from "@/config/categories";
import { CATEGORY_META, getCategoryMeta } from "@/config/categoryMeta";

/**
 * Premium mega menu.
 *
 * Layout: [icon rail | sub-category columns | featured visual card]
 * - Icon rail: 8 top-level categories, each with its own Lucide icon and
 *   accent color. Hover or focus reveals that branch on the right.
 * - Center panel: breadcrumbs (clickable to any ancestor) + sub-category
 *   columns. Sub-categories with grandchildren can be drilled into without
 *   leaving the menu.
 * - Right panel: featured visual card with imagery + CTA — gives the menu
 *   editorial weight and hints at content for shoppers who don't know
 *   where to start.
 */
const MegaMenu = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const [focusedSlug, setFocusedSlug] = useState<string>(CATEGORIES[0].slug);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Close on Escape for keyboard users.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const trail = useMemo(() => getCategoryPath(focusedSlug), [focusedSlug]);
  const topLevelSlug = trail[0]?.slug ?? CATEGORIES[0].slug;
  const focused = trail[trail.length - 1] ?? CATEGORIES[0];
  const hasChildren = (focused.children?.length ?? 0) > 0;
  const meta = getCategoryMeta(topLevelSlug);
  const FeaturedIcon = meta.icon;

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close categories menu"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-[3px] animate-in fade-in duration-200"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-label="All categories"
        className="absolute left-0 right-0 top-full z-50 mx-auto mt-3 max-w-[1450px] px-4 md:px-6"
      >
        <div className="rounded-3xl border border-header-border/70 bg-header shadow-[0_24px_60px_-12px_hsl(var(--foreground)/0.25)] overflow-hidden animate-in fade-in slide-in-from-top-3 duration-300">
          {/* Header strip with close button */}
          <div className="flex items-center justify-between border-b border-header-border/60 px-6 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-header-muted">
              Shop by Category
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-8 w-8 items-center justify-center rounded-full text-header-muted hover:bg-sage-soft hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-[280px_1fr_280px] min-h-[460px]">
            {/* ===== Left: icon rail ===== */}
            <nav
              aria-label="Top-level categories"
              className="border-r border-header-border/60 bg-gradient-to-b from-sage-soft/20 to-transparent py-3"
            >
              {CATEGORIES.map((cat) => {
                const isActive = cat.slug === topLevelSlug;
                const m = getCategoryMeta(cat.slug);
                const Icon = m.icon;
                const childCount = countLeaves(cat);
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onMouseEnter={() => setFocusedSlug(cat.slug)}
                    onFocus={() => setFocusedSlug(cat.slug)}
                    onClick={() => setFocusedSlug(cat.slug)}
                    className={[
                      "group flex w-full items-center gap-3 px-4 py-2.5 text-left transition-all duration-150",
                      "border-l-[3px]",
                      isActive
                        ? "bg-sage-soft/60 border-sage"
                        : "border-transparent hover:bg-sage-soft/30",
                    ].join(" ")}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                      style={{
                        backgroundColor: `hsl(${m.accent})`,
                      }}
                    >
                      <Icon className="h-4 w-4 text-foreground" strokeWidth={2.25} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className={[
                          "block text-sm font-semibold leading-tight truncate",
                          isActive ? "text-foreground" : "text-foreground",
                        ].join(" ")}
                      >
                        {cat.name}
                      </span>
                      {childCount > 0 && (
                        <span className="block text-[11px] text-header-muted leading-tight mt-0.5">
                          {childCount} {childCount === 1 ? "category" : "categories"}
                        </span>
                      )}
                    </span>
                    <ChevronRight
                      className={[
                        "h-4 w-4 shrink-0 transition-all duration-200",
                        isActive
                          ? "text-sage translate-x-0.5"
                          : "text-header-muted/60 group-hover:text-foreground",
                      ].join(" ")}
                    />
                  </button>
                );
              })}
            </nav>

            {/* ===== Middle: breadcrumbs + sub-categories ===== */}
            <div key={focusedSlug} className="p-7 animate-in fade-in duration-200">
              {/* Clickable breadcrumb trail */}
              <nav
                aria-label="Category breadcrumbs"
                className="mb-4 flex flex-wrap items-center gap-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setFocusedSlug(CATEGORIES[0].slug)}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-header-muted hover:bg-sage-soft hover:text-foreground transition-colors"
                  aria-label="Reset to first category"
                >
                  <Home className="h-3 w-3" />
                </button>
                {trail.map((n, i) => {
                  const isLast = i === trail.length - 1;
                  return (
                    <span key={n.slug} className="flex items-center gap-0.5">
                      <ChevronRight className="h-3 w-3 text-header-muted/50" />
                      {isLast ? (
                        <span className="px-1.5 py-1 font-semibold text-foreground">
                          {n.name}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setFocusedSlug(n.slug)}
                          className="rounded-md px-1.5 py-1 text-header-muted hover:bg-sage-soft hover:text-foreground transition-colors"
                        >
                          {n.name}
                        </button>
                      )}
                    </span>
                  );
                })}
              </nav>

              {/* Title + Shop all */}
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
                    {focused.name}
                  </h2>
                  <p className="mt-1 text-sm text-header-muted">
                    {focused.description ?? meta.tagline}
                  </p>
                </div>
                <Link
                  to={categoryHref(focused.slug)}
                  onClick={onClose}
                  className="group inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-sage hover:text-sage-foreground transition-colors whitespace-nowrap shrink-0"
                >
                  Shop all
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              {hasChildren ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-6">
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
                <div className="rounded-2xl border border-dashed border-header-border bg-sage-soft/20 p-8 text-center">
                  <p className="text-sm text-header-muted">
                    No sub-categories yet. Click <span className="font-semibold text-foreground">Shop all</span> to browse {focused.name}.
                  </p>
                </div>
              )}
            </div>

            {/* ===== Right: featured visual card ===== */}
            <aside className="hidden lg:block border-l border-header-border/60 p-5">
              <Link
                to={categoryHref(topLevelSlug)}
                onClick={onClose}
                className="group relative block h-full overflow-hidden rounded-2xl shadow-md hover:shadow-xl transition-all duration-300"
              >
                <img
                  src={meta.image}
                  alt={trail[0]?.name ?? ""}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                {/* Gradient overlay for legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-transparent" />

                {/* Top icon chip */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-background/90 backdrop-blur px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                  <FeaturedIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Featured
                </div>

                {/* Bottom copy + CTA */}
                <div className="absolute inset-x-0 bottom-0 p-5 text-background">
                  <h3 className="text-xl font-extrabold tracking-tight">
                    {trail[0]?.name}
                  </h3>
                  <p className="mt-1 text-xs text-background/85 leading-snug">
                    {meta.tagline}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};

/** Count direct + grandchild leaves under a node, for the rail subtitle. */
const countLeaves = (node: CategoryNode): number => {
  if (!node.children) return 0;
  return node.children.length;
};

const SubColumn = ({
  node,
  onDrillIn,
  onNavigate,
}: {
  node: CategoryNode;
  onDrillIn: (slug: string) => void;
  onNavigate: () => void;
}) => {
  const hasGrandchildren = !!node.children?.some(
    (c) => (c.children?.length ?? 0) > 0,
  );
  return (
    <div>
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-header-border/50">
        <Link
          to={categoryHref(node.slug)}
          onClick={onNavigate}
          className="block text-[13px] font-bold uppercase tracking-wide text-foreground hover:text-sage transition-colors"
        >
          {node.name}
        </Link>
        {hasGrandchildren && (
          <button
            type="button"
            onClick={() => onDrillIn(node.slug)}
            aria-label={`Browse ${node.name}`}
            className="rounded-full p-1 text-header-muted hover:bg-sage-soft hover:text-foreground transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {node.children && node.children.length > 0 && (
        <ul className="mt-2.5 space-y-1">
          {node.children.slice(0, 7).map((leaf) => {
            const leafHasKids = (leaf.children?.length ?? 0) > 0;
            return (
              <li key={leaf.slug}>
                <div className="group flex items-center justify-between gap-2 rounded-md px-1.5 py-1 hover:bg-sage-soft/40 transition-colors">
                  <Link
                    to={categoryHref(leaf.slug)}
                    onClick={onNavigate}
                    className="flex-1 min-w-0 text-sm text-header-muted group-hover:text-foreground transition-colors truncate"
                  >
                    {leaf.name}
                  </Link>
                  {leafHasKids && (
                    <button
                      type="button"
                      onClick={() => onDrillIn(leaf.slug)}
                      aria-label={`Browse ${leaf.name}`}
                      className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-header-muted hover:text-sage transition-all"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
          {node.children.length > 7 && (
            <li>
              <button
                type="button"
                onClick={() => onDrillIn(node.slug)}
                className="mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-semibold text-sage hover:bg-sage-soft transition-colors"
              >
                +{node.children.length - 7} more
                <ChevronRight className="h-3 w-3" />
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

/** Trigger button + menu, all in one. Use inside a `relative` container. */
export const AllCategoriesButton = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={[
          "hidden lg:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition-all whitespace-nowrap",
          open
            ? "bg-foreground text-background"
            : "bg-sage text-sage-foreground hover:opacity-90",
        ].join(" ")}
      >
        <Menu className="h-4 w-4" />
        All Categories
      </button>
      <MegaMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default MegaMenu;
