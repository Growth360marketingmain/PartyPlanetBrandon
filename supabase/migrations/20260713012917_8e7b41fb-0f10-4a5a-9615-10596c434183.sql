CREATE TABLE IF NOT EXISTS public.parity_checks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  run_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source TEXT NOT NULL,
  ok BOOLEAN NOT NULL,
  discrepancies JSONB NOT NULL DEFAULT '{}'::jsonb,
  elapsed_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.parity_checks TO authenticated;
GRANT ALL ON public.parity_checks TO service_role;

ALTER TABLE public.parity_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read parity checks"
  ON public.parity_checks
  FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'));

CREATE INDEX IF NOT EXISTS idx_parity_checks_run_at ON public.parity_checks (run_at DESC);
CREATE INDEX IF NOT EXISTS idx_parity_checks_ok ON public.parity_checks (ok, run_at DESC);

CREATE OR REPLACE VIEW public.v_storefront_category_counts AS
WITH visible AS (
  SELECT p.woo_id, p.category_slugs
  FROM public.products p
  LEFT JOIN public.products_clean pc ON pc.woo_product_id = p.woo_id
  WHERE p.status = 'publish'
    AND p.catalog_visibility IN ('visible', 'catalog')
    AND p.stock_status <> 'outofstock'
    AND COALESCE(pc.hidden_from_filters, false) IS NOT TRUE
),
exploded AS (
  SELECT DISTINCT v.woo_id, s AS slug
  FROM visible v
  CROSS JOIN LATERAL unnest(COALESCE(v.category_slugs, ARRAY[]::text[])) AS s
  WHERE s NOT IN (
    'balloon-numbers-toppers','balloon-shapes-bouquet','standard-bouquet-toppers',
    'super-shape-bouquet-toppers','latex-balloons-builder','balloon-weights','balloon-weights-bouquet'
  )
)
SELECT c.id, c.slug, c.name, c.parent_id,
  (SELECT count(DISTINCT e.woo_id) FROM exploded e WHERE e.slug = c.slug)::int AS shop_direct_count,
  (SELECT count(DISTINCT e.woo_id)
     FROM exploded e
     JOIN public.woo_categories x ON x.slug = e.slug
    WHERE x.id = c.id OR c.id = ANY(COALESCE(x.ancestor_ids, ARRAY[]::bigint[]))
  )::int AS shop_descendant_count
FROM public.woo_categories c
WHERE c.slug NOT IN (
  'balloon-numbers-toppers','balloon-shapes-bouquet','standard-bouquet-toppers',
  'super-shape-bouquet-toppers','latex-balloons-builder','balloon-weights','balloon-weights-bouquet'
);

GRANT SELECT ON public.v_storefront_category_counts TO authenticated, service_role;