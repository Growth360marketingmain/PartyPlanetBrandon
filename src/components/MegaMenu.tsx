import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Menu } from "lucide-react";
import {
  CATEGORIES,
  type CategoryNode,
  categoryHref,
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
  const [activeSlug, setActiveSlug] = useState<string>(CATEGORIES[0].slug);

  if (!open) return null;

  const active = CATEGORIES.find((c) => c.slug === activeSlug) ?? CATEGORIES[0];
  const hasChildren = (active.children?.length ?? 0) > 0;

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
                const isActive = cat.slug === activeSlug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onMouseEnter={() => setActiveSlug(cat.slug)}
                    onFocus={() => setActiveSlug(cat.slug)}
                    onClick={() => setActiveSlug(cat.slug)}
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
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {active.name}
                  </h2>
                  {active.description && (
                    <p className="mt-0.5 text-sm text-header-muted">
                      {active.description}
                    </p>
                  )}
                </div>
                <Link
                  to={categoryHref(active.slug)}
                  onClick={onClose}
                  className="text-sm font-medium text-sage hover:underline whitespace-nowrap"
                >
                  Shop all {active.name} →
                </Link>
              </div>

              {hasChildren ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  {active.children!.map((sub) => (
                    <SubColumn key={sub.slug} node={sub} onNavigate={onClose} />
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
  onNavigate,
}: {
  node: CategoryNode;
  onNavigate: () => void;
}) => (
  <div>
    <Link
      to={categoryHref(node.slug)}
      onClick={onNavigate}
      className="block text-sm font-bold text-foreground hover:text-sage transition-colors"
    >
      {node.name}
    </Link>
    {node.children && node.children.length > 0 && (
      <ul className="mt-2 space-y-1.5">
        {node.children.slice(0, 8).map((leaf) => (
          <li key={leaf.slug}>
            <Link
              to={categoryHref(leaf.slug)}
              onClick={onNavigate}
              className="text-sm text-header-muted hover:text-sage transition-colors"
            >
              {leaf.name}
            </Link>
          </li>
        ))}
        {node.children.length > 8 && (
          <li>
            <Link
              to={categoryHref(node.slug)}
              onClick={onNavigate}
              className="text-sm font-medium text-sage hover:underline"
            >
              +{node.children.length - 8} more →
            </Link>
          </li>
        )}
      </ul>
    )}
  </div>
);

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