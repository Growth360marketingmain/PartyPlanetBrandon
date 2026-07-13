
CREATE TABLE public.stripe_webhook_events (
  id text PRIMARY KEY,
  type text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  outcome text,
  payload_summary jsonb
);
GRANT SELECT ON public.stripe_webhook_events TO authenticated;
GRANT ALL ON public.stripe_webhook_events TO service_role;
ALTER TABLE public.stripe_webhook_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read webhook events"
  ON public.stripe_webhook_events FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.payment_events_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_order_id bigint,
  stripe_event_id text,
  event_type text NOT NULL,
  payment_intent_id text,
  from_status text,
  to_status text,
  amount_cents bigint,
  reason text,
  source text NOT NULL DEFAULT 'payments-webhook',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_events_log_order ON public.payment_events_log(woo_order_id, created_at DESC);
CREATE INDEX idx_payment_events_log_created ON public.payment_events_log(created_at DESC);
GRANT SELECT ON public.payment_events_log TO authenticated;
GRANT ALL ON public.payment_events_log TO service_role;
ALTER TABLE public.payment_events_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read payment events"
  ON public.payment_events_log FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.checkout_failure_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id bigint,
  payment_intent_id text,
  category text NOT NULL,
  stripe_code text,
  decline_code text,
  message text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_checkout_failure_log_created ON public.checkout_failure_log(created_at DESC);
GRANT SELECT ON public.checkout_failure_log TO authenticated;
GRANT ALL ON public.checkout_failure_log TO service_role;
ALTER TABLE public.checkout_failure_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read checkout failures"
  ON public.checkout_failure_log FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));
