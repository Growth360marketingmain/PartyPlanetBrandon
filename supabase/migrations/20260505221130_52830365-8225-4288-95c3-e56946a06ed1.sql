-- Per-bouquet configuration & content
CREATE TABLE IF NOT EXISTS public.bouquet_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_product_id bigint NOT NULL UNIQUE,
  product_slug text,

  -- Builder constraints
  allowed_slot_keys text[] NOT NULL DEFAULT '{}',
  max_balloons integer,
  min_balloons integer,
  allowed_color_families text[] NOT NULL DEFAULT '{}',  -- empty = no restriction
  allowed_balloon_types text[] NOT NULL DEFAULT '{}',   -- e.g. {latex,foil}
  notes text,

  -- Mandatory transport bag (Woo product)
  bag_woo_product_id bigint,
  bag_count integer NOT NULL DEFAULT 1,

  -- Treatment (Hi-Float) pricing
  treatment_enabled boolean NOT NULL DEFAULT true,
  treatment_flat_price numeric NOT NULL DEFAULT 0,
  treatment_per_balloon_price numeric NOT NULL DEFAULT 0,
  treatment_label text NOT NULL DEFAULT 'Hi-Float treatment',
  treatment_helper text NOT NULL DEFAULT 'Treated balloons stay afloat up to 3 days. Untreated last 6–8 hours.',

  -- Editable content
  description_md text,
  what_you_get jsonb NOT NULL DEFAULT '[]'::jsonb,    -- string[]
  reviews jsonb NOT NULL DEFAULT '[]'::jsonb,         -- [{author,rating,title,body,date}]

  -- AI draft tracking
  content_status text NOT NULL DEFAULT 'draft',        -- draft|approved
  content_generated_at timestamptz,

  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bouquet_rules_slug ON public.bouquet_rules(product_slug);

ALTER TABLE public.bouquet_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Bouquet rules readable by everyone"
  ON public.bouquet_rules FOR SELECT USING (true);

CREATE POLICY "Admins manage bouquet rules"
  ON public.bouquet_rules FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER bouquet_rules_set_updated_at
  BEFORE UPDATE ON public.bouquet_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();