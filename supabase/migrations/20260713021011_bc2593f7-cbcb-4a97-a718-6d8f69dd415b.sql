
-- 0. Admin-check helper (idempotent)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- 1. Extend category_filter_config
ALTER TABLE public.category_filter_config
  ADD COLUMN IF NOT EXISTS category_path text,
  ADD COLUMN IF NOT EXISTS woo_category_id bigint,
  ADD COLUMN IF NOT EXISTS suppressed_facets text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS notes text;

CREATE INDEX IF NOT EXISTS idx_cfc_category_path ON public.category_filter_config(category_path);
CREATE INDEX IF NOT EXISTS idx_cfc_woo_category_id ON public.category_filter_config(woo_category_id);

-- 2. Filter taxonomy uniqueness (for safe upsert)
CREATE UNIQUE INDEX IF NOT EXISTS uq_filter_taxonomy_group_value
  ON public.filter_taxonomy (filter_group, lower(filter_value));

-- 3. Normalization dictionary uniqueness
CREATE UNIQUE INDEX IF NOT EXISTS uq_normalization_dictionary_kind_raw
  ON public.normalization_dictionary (kind, lower(raw_value));

-- 4. Review queue
CREATE TABLE IF NOT EXISTS public.filter_review_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_product_id bigint NOT NULL,
  sku text,
  product_name text,
  category_path text,
  filter_group text,
  suggested_value text,
  confidence numeric,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  resolved_by uuid,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_frq_status ON public.filter_review_queue(status);
CREATE INDEX IF NOT EXISTS idx_frq_product ON public.filter_review_queue(woo_product_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_frq_open
  ON public.filter_review_queue(woo_product_id, coalesce(filter_group,''), coalesce(suggested_value,''))
  WHERE status = 'pending';

GRANT SELECT, INSERT, UPDATE, DELETE ON public.filter_review_queue TO authenticated;
GRANT ALL ON public.filter_review_queue TO service_role;
ALTER TABLE public.filter_review_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read review queue"
  ON public.filter_review_queue FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update review queue"
  ON public.filter_review_queue FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete review queue"
  ON public.filter_review_queue FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_frq_updated_at
  BEFORE UPDATE ON public.filter_review_queue
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Classifier error log
CREATE TABLE IF NOT EXISTS public.filter_sync_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_product_id bigint,
  phase text,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fse_created ON public.filter_sync_errors(created_at DESC);

GRANT SELECT ON public.filter_sync_errors TO authenticated;
GRANT ALL ON public.filter_sync_errors TO service_role;
ALTER TABLE public.filter_sync_errors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read filter sync errors"
  ON public.filter_sync_errors FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
