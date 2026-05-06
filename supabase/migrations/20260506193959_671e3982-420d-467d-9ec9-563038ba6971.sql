
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS stock_quantity integer,
  ADD COLUMN IF NOT EXISTS manage_stock boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS backorders text;

-- Backfill from full_payload
UPDATE public.products
SET stock_quantity = NULLIF(full_payload->>'stock_quantity','')::int,
    manage_stock = COALESCE((full_payload->>'manage_stock')::boolean, false),
    backorders = full_payload->>'backorders'
WHERE full_payload IS NOT NULL;

-- Realtime
ALTER TABLE public.products REPLICA IDENTITY FULL;
ALTER TABLE public.product_variations REPLICA IDENTITY FULL;

DO $$ BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
  EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.product_variations;
  EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;
