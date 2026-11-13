CREATE TABLE public.edge_rate_limits (
  bucket text NOT NULL,
  key_hash text NOT NULL,
  window_start timestamptz NOT NULL,
  hits integer NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, key_hash, window_start)
);

GRANT ALL ON public.edge_rate_limits TO service_role;

ALTER TABLE public.edge_rate_limits ENABLE ROW LEVEL SECURITY;

CREATE INDEX edge_rate_limits_window_idx ON public.edge_rate_limits (window_start);

-- Atomically counts one hit for a caller in the current window and reports
-- whether it is still within the limit. Only backend functions may call it.
CREATE OR REPLACE FUNCTION public.consume_rate_limit(_bucket text, _key_hash text, _limit integer, _window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO 'public'
AS $$
DECLARE
  w int := greatest(coalesce(_window_seconds, 3600), 1);
  ws timestamptz := to_timestamp(floor(extract(epoch FROM now()) / w) * w);
  n int;
BEGIN
  INSERT INTO public.edge_rate_limits AS r (bucket, key_hash, window_start, hits)
  VALUES (_bucket, _key_hash, ws, 1)
  ON CONFLICT (bucket, key_hash, window_start) DO UPDATE SET hits = r.hits + 1
  RETURNING hits INTO n;

  IF random() < 0.02 THEN
    DELETE FROM public.edge_rate_limits WHERE window_start < now() - interval '2 days';
  END IF;

  RETURN n <= greatest(coalesce(_limit, 1), 1);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, text, integer, integer) TO service_role;