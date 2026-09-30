CREATE TABLE public.delivery_quote_cache (
  address_key text PRIMARY KEY,
  distance_meters integer,
  route_exists boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.delivery_quote_cache TO service_role;
ALTER TABLE public.delivery_quote_cache ENABLE ROW LEVEL SECURITY;