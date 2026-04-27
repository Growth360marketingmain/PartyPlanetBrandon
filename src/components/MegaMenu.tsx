import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home, Menu } from "lucide-react";
import {
  CATEGORIES,
  type CategoryNode,
  categoryHref,
  getCategoryPath,
} from "@/config/categories";

/**
 * Desktop mega menu. Click "All Categories" to open; hovering a top-level
 * category in the left rail reveals its sub-tree on the right. Closes on
 * outside click, Escape, or after a link is followed.
 */
const MegaMenu = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  // The slug currently shown in the right panel. Starts at a top-level
  // category and can be pushed deeper when a user clicks a sub-category
  // breadcrumb or drills in via "Browse →".
  const [focusedSlug, setFocusedSlug] = useState<string>(CATEGORIES[0].slug);

  // Breadcrumb trail to the focused node — root → ... → focused.
  const trail = useMemo(() => getCategoryPath(focusedSlug), [focusedSlug]);
  // Top-level ancestor highlighted in the left rail.
  const topLevelSlug = trail[0]?.slug ?? CATEGORIES[0].slug;
  const focused = trail[trail.length - 1] ?? CATEGORIES[0];
  const hasChildren = (focused.children?.length ?? 0) > 0;

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close categories menu"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-[2px] animate-in fade-in"
      />

      <div
        role="dialog"
        aria-label="All categories"
        className="absolute left-0 right-0 top-full z-50 mx-auto mt-2 max-w-[1450px] px-4 md:px-6"
      >
        <div className="rounded-2xl border border-header-border bg-header shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
          <div className="grid grid-cols-[260px_1fr] min-h-[420px]">
            {/* Left rail: top-level categories */}
            <nav className="border-r border-header-border bg-sage-soft/30 py-3">
              {CATEGORIES.map((cat) => {
                const isActive = cat.slug === topLevelSlug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onMouseEnter={() => setFocusedSlug(cat.slug)}
                    onFocus={() => setFocusedSlug(cat.slug)}
                    onClick={() => setFocusedSlug(cat.slug)}
                    className={[
                      "flex w-full items-center justify-between px-5 py-2.5 text-left text-sm font-semibold transition-colors",
                      isActive
                        ? "bg-sage text-sage-foreground"
                        : "text-foreground hover:bg-sage-soft",
                    ].join(" ")}
                  >
                    <span>{cat.name}</span>
                    <ChevronRight className="h-4 w-4 opacity-70" />
                  </button>
                );
              })}
            </nav>

            {/* Right panel: sub-categories */}
            <div className="p-6">
              {/* Breadcrumb trail — every segment is jumpable. The last
                  segment isn't a link (it's where you already are) but
                  earlier ones navigate the panel to that level. */}
              <nav
                aria-label="Category breadcrumbs"
                className="mb-3 flex flex-wrap items-center gap-1 text-xs text-header-muted"
              >
                <button
                  type="button"
                  onClick={() => setFocusedSlug(CATEGORIES[0].slug)}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-sage-soft hover:text-foreground transition-colors"
                  aria-label="All categories"
                >
                  <Home className="h-3 w-3" />
                </button>
                {trail.map((n, i) => {
                  const isLast = i === trail.length - 1;
                  return (
                    <span key={n.slug} className="flex items-center gap-1">
                      <ChevronRight className="h-3 w-3 opacity-60" />
                      {isLast ? (
                        <span className="px-1.5 py-0.5 font-semibold text-foreground">
                          {n.name}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setFocusedSlug(n.slug)}
                          className="rounded px-1.5 py-0.5 hover:bg-sage-soft hover:text-foreground transition-colors"
                        >
                          {n.name}
                        </button>
                      )}
                    </span>
                  );
                })}
              </nav>

              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {focused.name}
                  </h2>
                  {focused.description && (
                    <p className="mt-0.5 text-sm text-header-muted">
                      {focused.description}
                    </p>
                  )}
                </div>
                <Link
                  to={categoryHref(focused.slug)}
                  onClick={onClose}
                  className="text-sm font-medium text-sage hover:underline whitespace-nowrap"
                >
                  Shop all {focused.name} →
                </Link>
              </div>

              {hasChildren ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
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
                <p className="text-sm text-header-muted">
                  Browse all products in this category.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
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
  const hasGrandchildren =
    !!node.children?.some((c) => (c.children?.length ?? 0) > 0);
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <Link
          to={categoryHref(node.slug)}
          onClick={onNavigate}
          className="block text-sm font-bold text-foreground hover:text-sage transition-colors"
        >
          {node.name}
        </Link>
        {/* Drill-in button: pushes this node into the breadcrumb trail
            without leaving the menu, useful when its children have
            their own children to explore. */}
        {hasGrandchildren && (
          <button
            type="button"
            onClick={() => onDrillIn(node.slug)}
            aria-label={`Browse ${node.name}`}
            className="rounded p-0.5 text-header-muted hover:bg-sage-soft hover:text-foreground transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
      {node.children && node.children.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {node.children.slice(0, 8).map((leaf) => {
            const leafHasKids = (leaf.children?.length ?? 0) > 0;
            return (
              <li key={leaf.slug} className="flex items-center justify-between gap-2">
                <Link
                  to={categoryHref(leaf.slug)}
                  onClick={onNavigate}
                  className="text-sm text-header-muted hover:text-sage transition-colors"
                >
                  {leaf.name}
                </Link>
                {leafHasKids && (
                  <button
                    type="button"
                    onClick={() => onDrillIn(leaf.slug)}
                    aria-label={`Browse ${leaf.name}`}
                    className="rounded p-0.5 text-header-muted hover:bg-sage-soft hover:text-foreground transition-colors"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            );
          })}
          {node.children.length > 8 && (
            <li>
              <button
                type="button"
                onClick={() => onDrillIn(node.slug)}
                className="text-sm font-medium text-sage hover:underline"
              >
                +{node.children.length - 8} more →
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
        className="hidden lg:inline-flex items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-medium text-sage-foreground shadow-sm hover:opacity-90 transition-opacity whitespace-nowrap"
      >
        <Menu className="h-4 w-4" />
        All Categories
      </button>
      <MegaMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default MegaMenu;