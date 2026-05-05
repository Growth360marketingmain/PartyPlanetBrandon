
CREATE TABLE IF NOT EXISTS public.virtual_product_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  base_name text NOT NULL,
  product_type text NOT NULL,
  grouping_type text NOT NULL,
  primary_category_slugs text[] NOT NULL DEFAULT '{}',
  effective_category_slugs text[] NOT NULL DEFAULT '{}',
  image_url text,
  shared_attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  confidence numeric NOT NULL DEFAULT 0,
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  warnings jsonb NOT NULL DEFAULT '[]'::jsonb,
  reviewed boolean NOT NULL DEFAULT false,
  approved boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'suggested',
  slug text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS virtual_groups_status ON public.virtual_product_groups(status);
CREATE INDEX IF NOT EXISTS virtual_groups_type ON public.virtual_product_groups(product_type);
CREATE INDEX IF NOT EXISTS virtual_groups_approved ON public.virtual_product_groups(approved);

CREATE TABLE IF NOT EXISTS public.virtual_product_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  virtual_group_id uuid NOT NULL REFERENCES public.virtual_product_groups(id) ON DELETE CASCADE,
  option_type text NOT NULL,
  option_label text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  normalized_size text,
  normalized_color_family text,
  normalized_color_exact text,
  woo_product_id bigint NOT NULL,
  woo_variation_id bigint,
  sku text,
  price numeric,
  sale_price numeric,
  stock_status text,
  stock_quantity integer,
  image_url text,
  source_product_title text,
  source_type text NOT NULL DEFAULT 'simple',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS virtual_options_unique
  ON public.virtual_product_options (virtual_group_id, woo_product_id, COALESCE(woo_variation_id, 0));
CREATE INDEX IF NOT EXISTS virtual_options_group ON public.virtual_product_options(virtual_group_id);
CREATE INDEX IF NOT EXISTS virtual_options_woo_product ON public.virtual_product_options(woo_product_id);

ALTER TABLE public.virtual_product_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_product_options ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Approved virtual groups readable by everyone" ON public.virtual_product_groups;
CREATE POLICY "Approved virtual groups readable by everyone"
  ON public.virtual_product_groups FOR SELECT
  USING (approved = true);

DROP POLICY IF EXISTS "Admins manage virtual groups" ON public.virtual_product_groups;
CREATE POLICY "Admins manage virtual groups"
  ON public.virtual_product_groups FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Approved virtual options readable by everyone" ON public.virtual_product_options;
CREATE POLICY "Approved virtual options readable by everyone"
  ON public.virtual_product_options FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.virtual_product_groups g
    WHERE g.id = virtual_product_options.virtual_group_id AND g.approved = true
  ));

DROP POLICY IF EXISTS "Admins manage virtual options" ON public.virtual_product_options;
CREATE POLICY "Admins manage virtual options"
  ON public.virtual_product_options FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS trg_virtual_groups_updated ON public.virtual_product_groups;
CREATE TRIGGER trg_virtual_groups_updated
BEFORE UPDATE ON public.virtual_product_groups
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_virtual_options_updated ON public.virtual_product_options;
CREATE TRIGGER trg_virtual_options_updated
BEFORE UPDATE ON public.virtual_product_options
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
