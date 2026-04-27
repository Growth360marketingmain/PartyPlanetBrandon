import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  CATEGORIES,
  type CategoryNode,
  categoryHref,
} from "@/config/categories";

/**
 * Mobile drill-down category nav. Renders inside the existing Sheet.
 * Tapping a category with children pushes to that level; back button pops.
 */
const MobileCategoryNav = ({ onNavigate }: { onNavigate: () => void }) => {
  const [stack, setStack] = useState<CategoryNode[]>([]);

  const current = stack[stack.length - 1];
  const items: CategoryNode[] = current?.children ?? CATEGORIES;

  return (
    <div>
      {current ? (
        <button
          type="button"
          onClick={() => setStack((s) => s.slice(0, -1))}
          className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-sm font-medium text-header-muted hover:bg-sage-soft"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>
      ) : null}

      {current && (
        <Link
          to={categoryHref(current.slug)}
          onClick={onNavigate}
          className="flex w-full items-center justify-between rounded-md bg-sage px-3 py-3 text-sm font-semibold text-sage-foreground"
        >
          Shop all {current.name}
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}

      <ul className="mt-1">
        {items.map((node) => {
          const hasKids = (node.children?.length ?? 0) > 0;
          return (
            <li key={node.slug}>
              {hasKids ? (
                <button
                  type="button"
                  onClick={() => setStack((s) => [...s, node])}
                  className="flex w-full items-center justify-between rounded-md px-3 py-3 text-base font-medium text-foreground hover:bg-sage-soft"
                >
                  {node.name}
                  <ChevronRight className="h-4 w-4 text-header-muted" />
                </button>
              ) : (
                <Link
                  to={categoryHref(node.slug)}
                  onClick={onNavigate}
                  className="block rounded-md px-3 py-3 text-base font-medium text-foreground hover:bg-sage-soft"
                >
                  {node.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default MobileCategoryNav;