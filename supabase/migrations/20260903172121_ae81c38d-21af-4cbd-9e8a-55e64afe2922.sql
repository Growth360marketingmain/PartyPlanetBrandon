CREATE TABLE public.welcome_offer_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  code text NOT NULL,
  ip_hash text,
  redeemed boolean NOT NULL DEFAULT false,
  woo_coupon_id bigint,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX welcome_offer_claims_email_key ON public.welcome_offer_claims (lower(email));
CREATE INDEX welcome_offer_claims_ip_idx ON public.welcome_offer_claims (ip_hash, created_at DESC);

GRANT ALL ON public.welcome_offer_claims TO service_role;
ALTER TABLE public.welcome_offer_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view welcome offer claims"
  ON public.welcome_offer_claims FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.welcome_offer_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_hash text NOT NULL,
  email text,
  outcome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX welcome_offer_attempts_ip_idx ON public.welcome_offer_attempts (ip_hash, created_at DESC);

GRANT ALL ON public.welcome_offer_attempts TO service_role;
ALTER TABLE public.welcome_offer_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view welcome offer attempts"
  ON public.welcome_offer_attempts FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TRIGGER welcome_offer_claims_updated_at
  BEFORE UPDATE ON public.welcome_offer_claims
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();