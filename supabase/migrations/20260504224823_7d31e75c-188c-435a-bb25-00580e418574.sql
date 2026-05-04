CREATE TABLE IF NOT EXISTS public.sync_state (
  id integer PRIMARY KEY DEFAULT 1,
  phase text NOT NULL DEFAULT 'idle',
  next_page integer NOT NULL DEFAULT 1,
  per_page integer NOT NULL DEFAULT 20,
  total_pages integer,
  last_run_at timestamptz,
  last_success_at timestamptz,
  last_error text,
  last_error_page integer,
  failed_pages integer[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sync_state_singleton CHECK (id = 1)
);

ALTER TABLE public.sync_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view sync state"
  ON public.sync_state FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER sync_state_set_updated_at
  BEFORE UPDATE ON public.sync_state
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.sync_state (id, phase, next_page, per_page)
VALUES (1, 'idle', 1, 20)
ON CONFLICT (id) DO NOTHING;