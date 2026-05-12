type CategoryInput = {
  slug?: string | null;
  name?: string | null;
  path?: string | null;
};

export type StorefrontCategory = {
  slug: string;
  name: string;
  path?: string;
};

const HIDDEN_STOREFRONT_CATEGORY_SLUGS = new Set([
  "balloon-numbers-toppers",
  "balloon-shapes-bouquet",
  "standard-bouquet-toppers",
  "super-shape-bouquet-toppers",
  "latex-balloons-builder",
  "balloon-weights",
  "balloon-weights-bouquet",
]);

const isUncategorized = (value?: string | null) =>
  !!value && value.trim().toLowerCase() === "uncategorized";

export function isVisibleStorefrontCategorySlug(slug?: string | null) {
  return !!slug && !isUncategorized(slug) && !HIDDEN_STOREFRONT_CATEGORY_SLUGS.has(slug.trim().toLowerCase());
}

export function filterVisibleStorefrontCategories(
  categories: CategoryInput[],
): StorefrontCategory[] {
  const seen = new Set<string>();
  const visible: StorefrontCategory[] = [];

  for (const category of categories) {
    const slug = category.slug?.trim() ?? "";
    if (!isVisibleStorefrontCategorySlug(slug)) continue;
    if (seen.has(slug)) continue;

    seen.add(slug);
    visible.push({
      slug,
      name: isUncategorized(category.name) ? "" : category.name?.trim() ?? "",
      path: category.path?.trim() || undefined,
    });
  }

  return visible;
}

export function resolvePrimaryStorefrontCategory(
  primarySlug: string | null | undefined,
  categories: StorefrontCategory[],
): StorefrontCategory | null {
  if (isVisibleStorefrontCategorySlug(primarySlug)) {
    const exact = categories.find((category) => category.slug === primarySlug);
    if (exact) return exact;
  }

  return categories[0] ?? null;
}