
CREATE TABLE public.woo_finalization_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id bigint NOT NULL,
  payment_intent_id text NOT NULL,
  environment text NOT NULL CHECK (environment IN ('sandbox','live')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed')),
  attempts int NOT NULL DEFAULT 0,
  last_error text,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  locked_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, payment_intent_id)
);

CREATE INDEX idx_woo_finq_pending ON public.woo_finalization_queue (status, next_attempt_at) WHERE status IN ('pending','processing');

GRANT ALL ON public.woo_finalization_queue TO service_role;

ALTER TABLE public.woo_finalization_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service role manages finalization queue"
  ON public.woo_finalization_queue FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE TRIGGER trg_woo_finq_updated_at
  BEFORE UPDATE ON public.woo_finalization_queue
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
