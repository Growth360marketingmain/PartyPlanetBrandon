-- 1. Weighted search index -------------------------------------------------
CREATE OR REPLACE FUNCTION public.products_search_text_value(p public.products)
RETURNS tsvector
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT
    setweight(to_tsvector('english', coalesce(p.name, '')), 'A') ||
    setweight(to_tsvector('simple',  coalesce(p.sku, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(p.brand, '')), 'B') ||
    setweight(to_tsvector('english', array_to_string(coalesce(p.category_names, '{}'), ' ')), 'B') ||
    setweight(to_tsvector('english',
      array_to_string(coalesce(p.theme, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.character_name, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.license, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.color_family, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.color_exact, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.occasion, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.holiday, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.material, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.size_norm, '{}'), ' ') || ' ' ||
      array_to_string(coalesce(p.tags_norm, '{}'), ' ') || ' ' ||
      coalesce(p.balloon_type, '') || ' ' ||
      coalesce(p.product_type_norm, '') || ' ' ||
      coalesce(p.shape, '') || ' ' ||
      coalesce(p.season, '')
    ), 'C') ||
    setweight(to_tsvector('english',
      left(regexp_replace(coalesce(p.short_description, '') || ' ' || coalesce(p.ai_description, ''), '<[^>]*>', ' ', 'g'), 6000)
    ), 'D')
$$;

CREATE OR REPLACE FUNCTION public.products_search_text_trigger()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.search_text := public.products_search_text_value(NEW);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_search_text ON public.products;
CREATE TRIGGER trg_products_search_text
BEFORE INSERT OR UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.products_search_text_trigger();

UPDATE public.products p
SET search_text = public.products_search_text_value(p.*)
WHERE search_text IS NULL;

CREATE INDEX IF NOT EXISTS idx_products_sku_trgm
  ON public.products USING gin (sku extensions.gin_trgm_ops);

-- 2. Ranked search ----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.build_search_tsquery(q text)
RETURNS tsquery
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  words text[];
  parts text[] := '{}';
  w text;
BEGIN
  words := regexp_split_to_array(lower(regexp_replace(coalesce(q, ''), '[^a-z0-9\s]+', ' ', 'gi')), '\s+');
  FOREACH w IN ARRAY words LOOP
    IF length(w) > 0 THEN
      parts := parts || (quote_literal(w) || ':*');
    END IF;
    EXIT WHEN array_length(parts, 1) >= 6;
  END LOOP;
  IF array_length(parts, 1) IS NULL THEN
    RETURN NULL;
  END IF;
  RETURN to_tsquery('english', array_to_string(parts, ' & '));
EXCEPTION WHEN others THEN
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.search_product_ids(q text, max_results integer DEFAULT 600)
RETURNS TABLE(id uuid, rank real)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  WITH params AS (
    SELECT
      btrim(coalesce(q, '')) AS raw,
      public.build_search_tsquery(q) AS tsq
  )
  SELECT p.id,
    (
      coalesce(ts_rank(p.search_text, params.tsq), 0) * 4
      + CASE
          WHEN lower(p.name) = lower(params.raw) THEN 12
          WHEN lower(p.name) LIKE lower(params.raw) || '%' THEN 6
          WHEN p.name ILIKE '%' || params.raw || '%' THEN 3
          ELSE 0
        END
      + CASE WHEN p.sku IS NOT NULL AND p.sku ILIKE params.raw || '%' THEN 8 ELSE 0 END
      + coalesce(similarity(lower(p.name), lower(params.raw)), 0) * 2.5
      + CASE WHEN p.stock_status = 'instock' THEN 0.5 ELSE 0 END
      + CASE WHEN p.featured THEN 0.3 ELSE 0 END
      + least(coalesce(p.total_sales, 0), 100) / 200.0
    )::real AS rank
  FROM public.products p, params
  WHERE p.status = 'publish'
    AND p.catalog_visibility IN ('visible', 'catalog')
    AND p.stock_status <> 'outofstock'
    AND length(params.raw) > 0
    AND (
      (params.tsq IS NOT NULL AND p.search_text @@ params.tsq)
      OR p.name ILIKE '%' || params.raw || '%'
      OR (p.sku IS NOT NULL AND p.sku ILIKE '%' || params.raw || '%')
      OR (length(params.raw) >= 4 AND similarity(lower(p.name), lower(params.raw)) > 0.28)
    )
  ORDER BY rank DESC, p.total_sales DESC NULLS LAST
  LIMIT least(greatest(coalesce(max_results, 600), 1), 1000)
$$;

GRANT EXECUTE ON FUNCTION public.search_product_ids(text, integer) TO anon, authenticated, service_role;

-- 3. Search term log --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.search_queries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  query text NOT NULL,
  results integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.search_queries TO authenticated;
GRANT ALL ON public.search_queries TO service_role;

ALTER TABLE public.search_queries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read search queries" ON public.search_queries;
CREATE POLICY "Admins can read search queries"
ON public.search_queries FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE INDEX IF NOT EXISTS idx_search_queries_created_at
  ON public.search_queries (created_at DESC);

CREATE OR REPLACE FUNCTION public.popular_searches(days integer DEFAULT 30, max_results integer DEFAULT 8)
RETURNS TABLE(query text, hits bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lower(btrim(sq.query)) AS query, count(*) AS hits
  FROM public.search_queries sq
  WHERE sq.created_at > now() - (least(greatest(coalesce(days, 30), 1), 365) || ' days')::interval
    AND length(btrim(sq.query)) >= 3
    AND coalesce(sq.results, 1) > 0
  GROUP BY 1
  ORDER BY hits DESC, query ASC
  LIMIT least(greatest(coalesce(max_results, 8), 1), 20)
$$;

GRANT EXECUTE ON FUNCTION public.popular_searches(integer, integer) TO anon, authenticated, service_role;