-- Durable debounce marker so bursts of variation webhooks (one per size from
-- Lightspeed) only trigger one heavy parent reconcile, even across cold starts.
CREATE TABLE IF NOT EXISTS public.woo_parent_touch (
  woo_id bigint PRIMARY KEY,
  touched_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.woo_parent_touch TO service_role;

ALTER TABLE public.woo_parent_touch ENABLE ROW LEVEL SECURITY;

-- Internal sync bookkeeping: only edge functions (service_role) touch it.

-- Returns true only when this caller wins the debounce window for the product.
CREATE OR REPLACE FUNCTION public.claim_parent_recompute(_woo_id bigint, _window_seconds integer DEFAULT 20)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  claimed boolean := false;
BEGIN
  INSERT INTO public.woo_parent_touch (woo_id, touched_at)
  VALUES (_woo_id, now())
  ON CONFLICT (woo_id) DO UPDATE
    SET touched_at = now()
    WHERE public.woo_parent_touch.touched_at < now() - make_interval(secs => greatest(coalesce(_window_seconds, 20), 1))
  RETURNING true INTO claimed;

  RETURN coalesce(claimed, false);
END;
$$;