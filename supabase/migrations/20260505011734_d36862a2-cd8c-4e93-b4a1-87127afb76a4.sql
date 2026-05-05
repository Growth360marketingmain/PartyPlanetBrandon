
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS needs_category_review boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_products_needs_category_review
  ON public.products (needs_category_review) WHERE needs_category_review;

-- Backfill: any product whose only category is Uncategorized (or that has no real category)
UPDATE public.products p
   SET needs_category_review = true
 WHERE coalesce(array_length(
         array(SELECT s FROM unnest(p.category_slugs) s WHERE lower(s) <> 'uncategorized'), 1
       ), 0) = 0;
