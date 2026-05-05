CREATE TABLE public.product_variations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_variation_id bigint NOT NULL UNIQUE,
  woo_product_id bigint NOT NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  sku text,
  regular_price numeric,
  sale_price numeric,
  price numeric,
  on_sale boolean NOT NULL DEFAULT false,
  stock_status text,
  stock_quantity integer,
  manage_stock boolean NOT NULL DEFAULT false,
  attributes jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_url text,
  image_alt text,
  position integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'publish',
  date_modified timestamptz,
  full_payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX product_variations_woo_product_id_idx
  ON public.product_variations (woo_product_id);
CREATE INDEX product_variations_product_id_idx
  ON public.product_variations (product_id);
CREATE INDEX product_variations_sku_idx
  ON public.product_variations (sku);
CREATE INDEX product_variations_stock_status_idx
  ON public.product_variations (stock_status);
CREATE INDEX product_variations_attributes_gin_idx
  ON public.product_variations USING gin (attributes);

ALTER TABLE public.product_variations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Variations are viewable by everyone"
  ON public.product_variations FOR SELECT
  USING (true);

CREATE POLICY "Admins manage variations"
  ON public.product_variations FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER product_variations_set_updated_at
  BEFORE UPDATE ON public.product_variations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();