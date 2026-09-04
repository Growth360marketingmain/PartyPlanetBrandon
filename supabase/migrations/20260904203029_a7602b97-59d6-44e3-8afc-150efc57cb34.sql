ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS ai_description text,
  ADD COLUMN IF NOT EXISTS ai_meta_description text,
  ADD COLUMN IF NOT EXISTS ai_description_generated_at timestamptz,
  ADD COLUMN IF NOT EXISTS ai_description_version text;

CREATE TABLE IF NOT EXISTS public.product_description_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_id bigint NOT NULL UNIQUE,
  product_id uuid,
  priority integer NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'pending',
  attempts integer NOT NULL DEFAULT 0,
  error text,
  locked_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS product_description_jobs_pending_idx
  ON public.product_description_jobs (status, priority, created_at);

GRANT SELECT ON public.product_description_jobs TO authenticated;
GRANT ALL ON public.product_description_jobs TO service_role;
ALTER TABLE public.product_description_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view description jobs" ON public.product_description_jobs;
CREATE POLICY "Admins can view description jobs"
  ON public.product_description_jobs FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE IF NOT EXISTS public.product_description_job_state (
  id integer PRIMARY KEY DEFAULT 1,
  paused boolean NOT NULL DEFAULT false,
  pause_reason text,
  lease_until timestamptz,
  lease_owner uuid,
  processed_total integer NOT NULL DEFAULT 0,
  failed_total integer NOT NULL DEFAULT 0,
  last_run_at timestamptz,
  last_error text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_description_job_state_singleton CHECK (id = 1)
);

INSERT INTO public.product_description_job_state (id) VALUES (1)
  ON CONFLICT (id) DO NOTHING;

GRANT SELECT ON public.product_description_job_state TO authenticated;
GRANT ALL ON public.product_description_job_state TO service_role;
ALTER TABLE public.product_description_job_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view description job state" ON public.product_description_job_state;
CREATE POLICY "Admins can view description job state"
  ON public.product_description_job_state FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.enqueue_missing_product_descriptions(_limit integer DEFAULT 2000)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inserted_count integer;
BEGIN
  WITH candidates AS (
    SELECT p.woo_id,
           p.id AS product_id,
           (CASE WHEN p.best_seller THEN 0 ELSE 10 END
             + CASE WHEN p.total_sales > 0 THEN 0 ELSE 20 END
             + CASE WHEN p.stock_status = 'outofstock' THEN 40 ELSE 0 END
             + CASE WHEN p.featured THEN 0 ELSE 5 END) AS priority
    FROM public.products p
    WHERE p.status = 'publish'
      AND coalesce(btrim(p.ai_description), '') = ''
      AND length(btrim(regexp_replace(coalesce(p.full_payload->>'description', ''), '<[^>]*>', '', 'g'))) < 200
    ORDER BY p.best_seller DESC, p.total_sales DESC, (p.stock_status = 'outofstock'), p.date_created NULLS LAST
    LIMIT greatest(_limit, 0)
  )
  INSERT INTO public.product_description_jobs (woo_id, product_id, priority)
  SELECT c.woo_id, c.product_id, c.priority FROM candidates c
  ON CONFLICT (woo_id) DO NOTHING;

  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  RETURN inserted_count;
END;
$$;

DROP TRIGGER IF EXISTS set_product_description_jobs_updated_at ON public.product_description_jobs;
CREATE TRIGGER set_product_description_jobs_updated_at
  BEFORE UPDATE ON public.product_description_jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();