CREATE TABLE public.checkout_attempts (
  attempt_key text PRIMARY KEY,
  woo_order_id bigint NOT NULL,
  response jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.checkout_attempts TO service_role;
ALTER TABLE public.checkout_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages checkout attempts" ON public.checkout_attempts FOR ALL TO service_role USING (true) WITH CHECK (true);