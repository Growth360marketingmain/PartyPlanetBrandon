
-- =============================================================
-- products_clean
-- =============================================================
CREATE TABLE public.products_clean (
  woo_product_id bigint PRIMARY KEY,
  sku text,
  raw_name text,
  clean_title text,

  clean_primary_category text,
  clean_subcategory text,
  clean_category_path text,
  clean_secondary_categories text[] DEFAULT '{}',

  clean_product_type text,
  clean_color_family text,
  clean_color_secondary text[],
  clean_theme text,
  clean_occasion text,
  clean_character text,
  clean_audience text,
  clean_size text,
  clean_material text,
  clean_pack_size text,
  clean_shape text,
  clean_brand text,
  clean_holiday text,
  clean_sport text,
  clean_team text,

  clean_balloon_type text,
  clean_balloon_size text,
  clean_inflation_eligible boolean DEFAULT false,
  clean_pickup_eligible boolean DEFAULT true,
  clean_shipping_eligible boolean DEFAULT true,
  clean_delivery_eligible boolean DEFAULT false,

  clean_price_range text,
  clean_availability_status text,
  clean_search_keywords text,

  confidence_score numeric DEFAULT 0,
  needs_review boolean DEFAULT false,
  review_reason text,
  is_approved boolean DEFAULT false,
  hidden_from_filters boolean DEFAULT false,
  last_cleaned_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

GRANT SELECT ON public.products_clean TO anon, authenticated;
GRANT ALL ON public.products_clean TO service_role;
ALTER TABLE public.products_clean ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products_clean_public_read" ON public.products_clean
  FOR SELECT USING (true);
CREATE POLICY "products_clean_admin_write" ON public.products_clean
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_products_clean_primary_category ON public.products_clean(clean_primary_category);
CREATE INDEX idx_products_clean_subcategory ON public.products_clean(clean_subcategory);
CREATE INDEX idx_products_clean_product_type ON public.products_clean(clean_product_type);
CREATE INDEX idx_products_clean_color ON public.products_clean(clean_color_family);
CREATE INDEX idx_products_clean_theme ON public.products_clean(clean_theme);
CREATE INDEX idx_products_clean_occasion ON public.products_clean(clean_occasion);
CREATE INDEX idx_products_clean_audience ON public.products_clean(clean_audience);
CREATE INDEX idx_products_clean_balloon_type ON public.products_clean(clean_balloon_type);
CREATE INDEX idx_products_clean_needs_review ON public.products_clean(needs_review) WHERE needs_review = true;
CREATE INDEX idx_products_clean_keywords_trgm ON public.products_clean USING gin (clean_search_keywords gin_trgm_ops);

CREATE TRIGGER trg_products_clean_updated_at BEFORE UPDATE ON public.products_clean
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
-- filter_taxonomy  (locked approved values)
-- =============================================================
CREATE TABLE public.filter_taxonomy (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filter_group text NOT NULL,
  filter_value text NOT NULL,
  display_label text NOT NULL,
  slug text NOT NULL,
  parent_value text,
  applies_to_category text[],
  sort_order int DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (filter_group, filter_value)
);

GRANT SELECT ON public.filter_taxonomy TO anon, authenticated;
GRANT ALL ON public.filter_taxonomy TO service_role;
ALTER TABLE public.filter_taxonomy ENABLE ROW LEVEL SECURITY;

CREATE POLICY "filter_taxonomy_public_read" ON public.filter_taxonomy
  FOR SELECT USING (true);
CREATE POLICY "filter_taxonomy_admin_write" ON public.filter_taxonomy
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_filter_taxonomy_group ON public.filter_taxonomy(filter_group) WHERE is_active = true;

CREATE TRIGGER trg_filter_taxonomy_updated_at BEFORE UPDATE ON public.filter_taxonomy
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
-- product_filter_overrides  (manual corrections, always win)
-- =============================================================
CREATE TABLE public.product_filter_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_product_id bigint NOT NULL,
  field_name text NOT NULL,
  override_value text,
  override_array text[],
  note text,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (woo_product_id, field_name)
);

GRANT ALL ON public.product_filter_overrides TO service_role;
ALTER TABLE public.product_filter_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "overrides_admin_all" ON public.product_filter_overrides
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_overrides_woo_id ON public.product_filter_overrides(woo_product_id);

CREATE TRIGGER trg_overrides_updated_at BEFORE UPDATE ON public.product_filter_overrides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================
-- classification_rules  (tunable pattern rules)
-- =============================================================
CREATE TABLE public.classification_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field_name text NOT NULL,           -- e.g. clean_color_family
  pattern text NOT NULL,              -- regex (case-insensitive)
  match_value text NOT NULL,          -- approved value to assign
  priority int DEFAULT 100,           -- lower runs first
  confidence_weight numeric DEFAULT 1.0,
  source_field text DEFAULT 'title',  -- title|short_description|attributes|categories|tags
  is_active boolean DEFAULT true,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

GRANT ALL ON public.classification_rules TO service_role;
ALTER TABLE public.classification_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rules_admin_all" ON public.classification_rules
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_rules_field_active ON public.classification_rules(field_name, priority) WHERE is_active = true;

CREATE TRIGGER trg_rules_updated_at BEFORE UPDATE ON public.classification_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
