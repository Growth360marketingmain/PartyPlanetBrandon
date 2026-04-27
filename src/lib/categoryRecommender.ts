/**
 * Score categories against the user's recorded tag preferences.
 *
 * The mock product set already carries gender/size/season tags. We pivot
 * those into a per-category tag map, then rank categories by how strongly
 * they match the user's top tags.
 *
 * When real products are wired up, replace the PRODUCT source — the
 * recommender API stays the same.
 */
import { CATEGORY_BY_SLUG, type CategoryNode } from "@/config/categories";
import { type MockProduct } from "@/lib/mockProducts";
import {
  type TagPreferences,
  type TagGroup,
} from "@/lib/userTagPreferences";

// Re-import the raw product list. Kept private to mockProducts in spirit
// but re-derived here via getProductsForCategory across slugs would be
// expensive — instead expose a small helper.
import { getAllMockProducts } from "@/lib/mockProducts";

export type Recommendation = {
  node: CategoryNode;
  score: number;
  /** Human-readable reason like "Matches: Women, Halloween" */
  matchedTags: string[];
};

/** Group weights — gender is the strongest signal, season next, size last. */
const GROUP_WEIGHT: Record<TagGroup, number> = {
  gender: 3,
  season: 2,
  size: 1,
};

/**
 * Build a map of category slug → set of tags present in its products.
 * Categories are credited if ANY of their direct products carry the tag.
 */
const buildSlugTagIndex = (products: MockProduct[]) => {
  const idx: Record<string, { gender: Set<string>; size: Set<string>; season: Set<string> }> = {};
  for (const p of products) {
    for (const slug of p.categories) {
      const bucket =
        idx[slug] ??
        (idx[slug] = {
          gender: new Set(),
          size: new Set(),
          season: new Set(),
        });
      p.tags.gender?.forEach((t) => bucket.gender.add(t));
      p.tags.size?.forEach((t) => bucket.size.add(t));
      p.tags.season?.forEach((t) => bucket.season.add(t));
    }
  }
  return idx;
};

export const recommendCategories = (
  prefs: TagPreferences,
  limit = 4,
): Recommendation[] => {
  const products = getAllMockProducts();
  const idx = buildSlugTagIndex(products);

  const scores: Recommendation[] = [];

  for (const [slug, tags] of Object.entries(idx)) {
    const node = CATEGORY_BY_SLUG[slug];
    if (!node) continue;

    let score = 0;
    const matched: string[] = [];

    (Object.keys(GROUP_WEIGHT) as TagGroup[]).forEach((group) => {
      const userTags = prefs[group];
      tags[group].forEach((t) => {
        const userScore = userTags[t] ?? 0;
        if (userScore > 0) {
          score += userScore * GROUP_WEIGHT[group];
          if (!matched.includes(t)) matched.push(t);
        }
      });
    });

    // Prefer leaf-ish categories (depth ≥ 2) over giant top-level buckets,
    // so recommendations point somewhere specific.
    const depth = slug.split("-").length; // rough heuristic on our slug naming
    const depthBoost = Math.min(depth, 4) * 0.1;
    score = score + score * depthBoost;

    if (score > 0) {
      scores.push({ node, score, matchedTags: matched });
    }
  }

  scores.sort((a, b) => b.score - a.score);

  // De-dupe ancestors when a more specific descendant is already chosen,
  // so we don't show "Costumes" AND "Costumes → Women's → Plus Size".
  const chosen: Recommendation[] = [];
  const claimedSlugs = new Set<string>();
  for (const r of scores) {
    const slug = r.node.slug;
    // Skip if any already-chosen recommendation is a descendant of this one.
    const isAncestorOfChosen = [...claimedSlugs].some((c) =>
      c !== slug && c.startsWith(slug + "-"),
    );
    if (isAncestorOfChosen) continue;
    chosen.push(r);
    claimedSlugs.add(slug);
    if (chosen.length >= limit) break;
  }

  return chosen;
};
