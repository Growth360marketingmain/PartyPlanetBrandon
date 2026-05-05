
-- Derived (extra) category slugs we infer locally
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS derived_category_slugs text[] NOT NULL DEFAULT '{}'::text[];

CREATE INDEX IF NOT EXISTS idx_products_derived_category_slugs
  ON public.products USING gin (derived_category_slugs);

-- Classification runs (one row per audit batch)
CREATE TABLE IF NOT EXISTS public.classification_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'running',
  sample_size integer NOT NULL DEFAULT 0,
  notes text,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.classification_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage classification runs"
  ON public.classification_runs
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Per-product classification proposals
CREATE TABLE IF NOT EXISTS public.classification_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid REFERENCES public.classification_runs(id) ON DELETE CASCADE,
  bucket text NOT NULL,
  woo_id bigint NOT NULL,
  product_name text NOT NULL,
  current_categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_attributes jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_variations jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended_categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended_attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  recommended_filters jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended_variation_selectors jsonb NOT NULL DEFAULT '[]'::jsonb,
  multi_category boolean NOT NULL DEFAULT false,
  ai_used boolean NOT NULL DEFAULT false,
  confidence numeric NOT NULL DEFAULT 0,
  needs_review jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_classification_audit_run ON public.classification_audit(run_id);
CREATE INDEX IF NOT EXISTS idx_classification_audit_bucket ON public.classification_audit(bucket);
CREATE INDEX IF NOT EXISTS idx_classification_audit_status ON public.classification_audit(status);

ALTER TABLE public.classification_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage classification audit"
  ON public.classification_audit
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
