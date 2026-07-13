DROP VIEW IF EXISTS public.v_storefront_category_counts;

CREATE VIEW public.v_storefront_category_counts
WITH (security_invoker = true) AS
WITH visible AS (
  SELECT p.woo_id, COALESCE(p.category_slugs, ARRAY[]::text[]) AS slugs
  FROM public.products p
  LEFT JOIN public.products_clean pc ON pc.woo_product_id = p.woo_id
  WHERE p.status = 'publish'
    AND p.catalog_visibility IN ('visible', 'catalog')
    AND p.stock_status <> 'outofstock'
    AND COALESCE(pc.hidden_from_filters, false) IS NOT TRUE
),
tree AS (
  -- For each category we compute the full descendant slug list once.
  SELECT c.id AS root_id, c.slug AS root_slug, c.name AS root_name, c.parent_id,
    ARRAY(
      SELECT x.slug FROM public.woo_categories x
      WHERE x.id = c.id OR c.id = ANY(COALESCE(x.ancestor_ids, ARRAY[]::bigint[]))
    ) AS descendant_slugs
  FROM public.woo_categories c
)
SELECT
  t.root_id AS id,
  t.root_slug AS slug,
  t.root_name AS name,
  t.parent_id,
  (SELECT count(*) FROM visible v WHERE v.slugs && ARRAY[t.root_slug])::int AS shop_direct_count,
  (SELECT count(*) FROM visible v WHERE v.slugs && t.descendant_slugs)::int AS shop_descendant_count
FROM tree t
WHERE t.root_slug NOT IN (
  'balloon-numbers-toppers','balloon-shapes-bouquet','standard-bouquet-toppers',
  'super-shape-bouquet-toppers','latex-balloons-builder','balloon-weights','balloon-weights-bouquet'
);

GRANT SELECT ON public.v_storefront_category_counts TO authenticated, service_role;