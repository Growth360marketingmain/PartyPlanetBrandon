
-- Normalized attribute columns for filtering & search
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS sku text,
  ADD COLUMN IF NOT EXISTS brand text,
  ADD COLUMN IF NOT EXISTS color_family text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS color_exact text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS size_norm text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS size_group text,
  ADD COLUMN IF NOT EXISTS pack_count integer,
  ADD COLUMN IF NOT EXISTS material text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS finish text,
  ADD COLUMN IF NOT EXISTS shape text,
  ADD COLUMN IF NOT EXISTS theme text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS character_name text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS license text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS occasion text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS holiday text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS season text,
  ADD COLUMN IF NOT EXISTS decade text,
  ADD COLUMN IF NOT EXISTS audience_gender text,
  ADD COLUMN IF NOT EXISTS age_group text,
  ADD COLUMN IF NOT EXISTS product_type_norm text,
  ADD COLUMN IF NOT EXISTS balloon_type text,
  ADD COLUMN IF NOT EXISTS inflation_type text,
  ADD COLUMN IF NOT EXISTS indoor_outdoor text,
  ADD COLUMN IF NOT EXISTS placement text,
  ADD COLUMN IF NOT EXISTS reusable_disposable text,
  ADD COLUMN IF NOT EXISTS local_pickup_available boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS delivery_available boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS best_seller boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS tags_norm text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS dietary text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS flavor text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS search_text tsvector;

-- Backfill best_seller hint from total_sales (top decile)
-- (intentionally left to normalizer)

-- Indexes
CREATE INDEX IF NOT EXISTS idx_products_color_family   ON public.products USING GIN (color_family);
CREATE INDEX IF NOT EXISTS idx_products_color_exact    ON public.products USING GIN (color_exact);
CREATE INDEX IF NOT EXISTS idx_products_size_norm      ON public.products USING GIN (size_norm);
CREATE INDEX IF NOT EXISTS idx_products_theme          ON public.products USING GIN (theme);
CREATE INDEX IF NOT EXISTS idx_products_character      ON public.products USING GIN (character_name);
CREATE INDEX IF NOT EXISTS idx_products_license        ON public.products USING GIN (license);
CREATE INDEX IF NOT EXISTS idx_products_occasion       ON public.products USING GIN (occasion);
CREATE INDEX IF NOT EXISTS idx_products_holiday        ON public.products USING GIN (holiday);
CREATE INDEX IF NOT EXISTS idx_products_material       ON public.products USING GIN (material);
CREATE INDEX IF NOT EXISTS idx_products_tags_norm      ON public.products USING GIN (tags_norm);
CREATE INDEX IF NOT EXISTS idx_products_category_slugs ON public.products USING GIN (category_slugs);
CREATE INDEX IF NOT EXISTS idx_products_search_text    ON public.products USING GIN (search_text);
CREATE INDEX IF NOT EXISTS idx_products_brand          ON public.products (brand);
CREATE INDEX IF NOT EXISTS idx_products_product_type_norm ON public.products (product_type_norm);
CREATE INDEX IF NOT EXISTS idx_products_price          ON public.products (price);
CREATE INDEX IF NOT EXISTS idx_products_stock_status   ON public.products (stock_status);
