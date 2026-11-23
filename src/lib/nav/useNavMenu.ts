import { useMemo } from "react";
import { useLiveWooCategories } from "@/lib/woo/useLiveWooCategories";
import { useChristmasSeason } from "@/lib/season/christmas";
import { indexCategoryTree, resolveNavMenu, type NavDepartment } from "@/config/nav-menu";

/** Shared desktop + mobile menu, resolved against the live category tree. */
export function useNavMenu(): NavDepartment[] {
  const { tree, loading } = useLiveWooCategories();
  const season = useChristmasSeason();
  const christmas = season.active;
  return useMemo(() => {
    const index = !loading && tree.length > 0 ? indexCategoryTree(tree) : null;
    return resolveNavMenu(index, { christmas });
  }, [tree, loading, christmas]);
}
