CREATE TABLE IF NOT EXISTS public.category_filter_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- One of these matches:
  category_slug text,        -- exact category slug (e.g. "latex-balloons")
  applies_to_root text,      -- root family or "*" wildcard (e.g. "balloons", "costumes", "*")
  -- Facet definition:
  facet_key text NOT NULL,   -- column name on products (color_family, size_norm, balloon_type, etc.) or "price"
  facet_label text NOT NULL, -- "Color", "Size", "Character"
  display text NOT NULL DEFAULT 'checkboxes', -- chips | swatches | checkboxes | range
  position integer NOT NULL DEFAULT 100,
  enabled boolean NOT NULL DEFAULT true,
  options jsonb NOT NULL DEFAULT '{}'::jsonb, -- per-facet config (min, max, hidden values, ordering)
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT category_filter_config_target_chk
    CHECK ((category_slug IS NOT NULL) OR (applies_to_root IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS category_filter_config_uq_slug
  ON public.category_filter_config (category_slug, facet_key)
  WHERE category_slug IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS category_filter_config_uq_root
  ON public.category_filter_config (applies_to_root, facet_key)
  WHERE applies_to_root IS NOT NULL;

ALTER TABLE public.category_filter_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Filter config readable by everyone"
  ON public.category_filter_config FOR SELECT USING (true);
CREATE POLICY "Admins manage filter config"
  ON public.category_filter_config FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_category_filter_config_updated
  BEFORE UPDATE ON public.category_filter_config
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seeds: defaults per family
INSERT INTO public.category_filter_config (applies_to_root, facet_key, facet_label, display, position) VALUES
  -- Global fallback
  ('*',         'price',          'Price',     'range',      10),
  ('*',         'on_sale',        'Offers',    'toggle',     20),
  ('*',         'color_family',   'Color',     'swatches',   30),

  -- Balloons
  ('balloons',  'price',          'Price',     'range',      10),
  ('balloons',  'on_sale',        'Offers',    'toggle',     20),
  ('balloons',  'color_family',   'Color',     'swatches',   30),
  ('balloons',  'balloon_type',   'Type',      'chips',      40),
  ('balloons',  'size_group',     'Size',      'chips',      50),
  ('balloons',  'inflation_type', 'Inflation', 'chips',      60),
  ('balloons',  'theme',          'Theme',     'checkboxes', 70),
  ('balloons',  'pack_count',     'Pack size', 'chips',      80),

  -- Costumes
  ('costumes',  'price',          'Price',          'range',      10),
  ('costumes',  'on_sale',        'Offers',         'toggle',     20),
  ('costumes',  'audience_gender','Audience',       'chips',      30),
  ('costumes',  'age_group',      'Age',            'chips',      40),
  ('costumes',  'size_norm',      'Size',           'chips',      50),
  ('costumes',  'character_name', 'Character',      'checkboxes', 60),
  ('costumes',  'license',        'License',        'checkboxes', 70),
  ('costumes',  'theme',          'Theme',          'checkboxes', 80),
  ('costumes',  'color_family',   'Color',          'swatches',   90),

  -- Tableware
  ('tableware', 'price',         'Price',     'range',      10),
  ('tableware', 'on_sale',       'Offers',    'toggle',     20),
  ('tableware', 'color_family',  'Color',     'swatches',   30),
  ('tableware', 'theme',         'Theme',     'checkboxes', 40),
  ('tableware', 'character_name','Character', 'checkboxes', 50),
  ('tableware', 'pack_count',    'Pack size', 'chips',      60),
  ('tableware', 'material',      'Material',  'chips',      70),

  -- Decor
  ('decor',     'price',         'Price',     'range',      10),
  ('decor',     'on_sale',       'Offers',    'toggle',     20),
  ('decor',     'color_family',  'Color',     'swatches',   30),
  ('decor',     'theme',         'Theme',     'checkboxes', 40),
  ('decor',     'occasion',      'Occasion',  'checkboxes', 50),
  ('decor',     'material',      'Material',  'chips',      60),

  -- Candy & favors
  ('candy',     'price',         'Price',     'range',      10),
  ('candy',     'on_sale',       'Offers',    'toggle',     20),
  ('candy',     'color_family',  'Color',     'swatches',   30),
  ('candy',     'flavor',        'Flavor',    'chips',      40),
  ('candy',     'pack_count',    'Pack size', 'chips',      50),
  ('candy',     'brand',         'Brand',     'checkboxes', 60),

  -- Seasonal
  ('seasonal',  'price',         'Price',     'range',      10),
  ('seasonal',  'on_sale',       'Offers',    'toggle',     20),
  ('seasonal',  'holiday',       'Holiday',   'chips',      30),
  ('seasonal',  'color_family',  'Color',     'swatches',   40),
  ('seasonal',  'theme',         'Theme',     'checkboxes', 50),
  ('seasonal',  'character_name','Character', 'checkboxes', 60)
ON CONFLICT DO NOTHING;