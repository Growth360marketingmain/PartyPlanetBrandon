
-- Per-product source/confidence map for derived attributes.
-- Shape: { "color_family": [{value, source, confidence, approved}], ... }
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS attribute_sources jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Variation-level sizes pulled from full_payload.variations[*].attributes.
-- Used for variation-aware size filtering & matched_size on product cards.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS variation_sizes text[] NOT NULL DEFAULT '{}'::text[];

CREATE INDEX IF NOT EXISTS products_variation_sizes_gin
  ON public.products USING gin (variation_sizes);

-- Per-value approval gate: until a derived value is approved, it stays out
-- of public sidebar filters and product cards.
CREATE TABLE IF NOT EXISTS public.value_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,            -- e.g. color_family, theme, character_name
  raw_value text NOT NULL,
  normalized_value text,
  source text NOT NULL DEFAULT 'unknown', -- woo_category|woo_attribute|woo_tag|dictionary|title_parser|ai|manual
  confidence numeric NOT NULL DEFAULT 0,
  approved boolean NOT NULL DEFAULT false,
  reviewed boolean NOT NULL DEFAULT false,
  reason text,
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, raw_value)
);

ALTER TABLE public.value_approvals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Approved values readable by everyone" ON public.value_approvals;
CREATE POLICY "Approved values readable by everyone"
  ON public.value_approvals FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage value approvals" ON public.value_approvals;
CREATE POLICY "Admins manage value approvals"
  ON public.value_approvals FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS value_approvals_kind_approved
  ON public.value_approvals (kind, approved);

-- Backfill variation_sizes from existing full_payload data.
UPDATE public.products p
SET variation_sizes = COALESCE((
  SELECT array_agg(DISTINCT lower(trim(attr->>'option')))
  FROM jsonb_array_elements(COALESCE(p.full_payload->'variations','[]'::jsonb)) v,
       jsonb_array_elements(COALESCE(v->'attributes','[]'::jsonb)) attr
  WHERE lower(coalesce(attr->>'name','')) IN ('size','pa_size','balloon-size','pa_balloon-size')
    AND coalesce(attr->>'option','') <> ''
), '{}'::text[])
WHERE p.product_type = 'variable';

-- Mark uncategorized-only products for review.
UPDATE public.products
SET needs_category_review = true
WHERE category_slugs <@ ARRAY['uncategorized']::text[]
   OR (array_length(category_slugs, 1) IS NULL);
