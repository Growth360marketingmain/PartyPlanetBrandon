CREATE TABLE IF NOT EXISTS public.checkout_policy_consents (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  woo_order_id bigint,
  order_reference text,
  email text,
  customer_name text,
  policy_version text NOT NULL,
  agreement_text text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  final_sale_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_checkout_policy_consents_order ON public.checkout_policy_consents (woo_order_id);
CREATE INDEX IF NOT EXISTS idx_checkout_policy_consents_email ON public.checkout_policy_consents (email);

GRANT ALL ON public.checkout_policy_consents TO service_role;
GRANT SELECT ON public.checkout_policy_consents TO authenticated;

ALTER TABLE public.checkout_policy_consents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view consent records" ON public.checkout_policy_consents;
CREATE POLICY "Admins can view consent records"
ON public.checkout_policy_consents FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "No client inserts on consent records" ON public.checkout_policy_consents;
CREATE POLICY "No client inserts on consent records"
ON public.checkout_policy_consents FOR INSERT TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "No client updates on consent records" ON public.checkout_policy_consents;
CREATE POLICY "No client updates on consent records"
ON public.checkout_policy_consents FOR UPDATE TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "No client deletes on consent records" ON public.checkout_policy_consents;
CREATE POLICY "No client deletes on consent records"
ON public.checkout_policy_consents FOR DELETE TO anon, authenticated
USING (false);