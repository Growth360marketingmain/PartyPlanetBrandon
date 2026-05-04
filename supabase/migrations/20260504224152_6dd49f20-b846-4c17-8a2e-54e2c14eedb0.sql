CREATE TABLE IF NOT EXISTS public.sync_jobs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  kind text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  last_synced_page integer NOT NULL DEFAULT 0,
  total_pages integer,
  per_page integer NOT NULL DEFAULT 20,
  products_synced integer NOT NULL DEFAULT 0,
  categories_synced integer NOT NULL DEFAULT 0,
  error text,
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sync_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view sync jobs"
  ON public.sync_jobs FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER sync_jobs_set_updated_at
  BEFORE UPDATE ON public.sync_jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS sync_jobs_kind_started_idx ON public.sync_jobs(kind, started_at DESC);