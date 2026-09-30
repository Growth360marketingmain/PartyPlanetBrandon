-- Newsletter signups: only well-formed emails from known sources
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.email_signups;
CREATE POLICY "Anyone can subscribe with a valid email" ON public.email_signups FOR INSERT TO anon, authenticated
  WITH CHECK (length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND source IN ('welcome_popup','footer','newsletter','checkout'));

-- Snapshot state: only the single status row
DROP POLICY IF EXISTS "Snapshot state is public to read" ON public.storefront_snapshot_state;
CREATE POLICY "Snapshot status row is public" ON public.storefront_snapshot_state FOR SELECT USING (id = 1);

-- Catalog: only published items are public; admins see everything
DROP POLICY IF EXISTS "Products are viewable by everyone" ON public.products;
CREATE POLICY "Published products are public" ON public.products FOR SELECT USING (status = 'publish');
CREATE POLICY "Admins view all products" ON public.products FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Variations are viewable by everyone" ON public.product_variations;
CREATE POLICY "Published variations are public" ON public.product_variations FOR SELECT USING (status = 'publish');

DROP POLICY IF EXISTS "Storefront products are public to read" ON public.storefront_products;
CREATE POLICY "Published storefront products are public" ON public.storefront_products FOR SELECT USING (status = 'publish');
CREATE POLICY "Admins view all storefront products" ON public.storefront_products FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "products_clean_public_read" ON public.products_clean;
CREATE POLICY "Cleaned data public for published products" ON public.products_clean FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.products p WHERE p.woo_id = products_clean.woo_product_id AND p.status = 'publish'));

DROP POLICY IF EXISTS "Categories are viewable by everyone" ON public.woo_categories;
CREATE POLICY "Non-empty categories are public" ON public.woo_categories FOR SELECT USING (descendant_product_count > 0);
CREATE POLICY "Admins view all categories" ON public.woo_categories FOR SELECT TO authenticated USING (private.has_role(auth.uid(), 'admin'::app_role));

-- Internal dictionary: admins only (existing admin policy covers reads)
DROP POLICY IF EXISTS "Dictionary is readable by everyone" ON public.normalization_dictionary;

DROP POLICY IF EXISTS "filter_taxonomy_public_read" ON public.filter_taxonomy;
CREATE POLICY "Active filter values are public" ON public.filter_taxonomy FOR SELECT USING (is_active IS TRUE);

-- Bouquet builder + filter config: only enabled entries
DROP POLICY IF EXISTS "Bouquet rules readable by everyone" ON public.bouquet_rules;
CREATE POLICY "Enabled bouquet rules are public" ON public.bouquet_rules FOR SELECT USING (enabled);
DROP POLICY IF EXISTS "Slots readable by everyone" ON public.bouquet_slots;
CREATE POLICY "Enabled slots are public" ON public.bouquet_slots FOR SELECT USING (enabled);
DROP POLICY IF EXISTS "Slot items readable by everyone" ON public.bouquet_slot_items;
CREATE POLICY "Enabled slot items are public" ON public.bouquet_slot_items FOR SELECT USING (enabled);
DROP POLICY IF EXISTS "Customizer config readable by everyone" ON public.bouquet_customizer_config;
CREATE POLICY "Enabled customizer fields are public" ON public.bouquet_customizer_config FOR SELECT USING (enabled);
DROP POLICY IF EXISTS "Filter config readable by everyone" ON public.category_filter_config;
CREATE POLICY "Enabled filter config is public" ON public.category_filter_config FOR SELECT USING (enabled);
DROP POLICY IF EXISTS "Templates readable by everyone" ON public.bouquet_templates;
CREATE POLICY "Complete templates are public" ON public.bouquet_templates FOR SELECT USING (coalesce(base_image_url, '') <> '');
DROP POLICY IF EXISTS "Template slots readable by everyone" ON public.bouquet_template_slots;
CREATE POLICY "Slots of complete templates are public" ON public.bouquet_template_slots FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.bouquet_templates t WHERE t.id = bouquet_template_slots.template_id AND coalesce(t.base_image_url, '') <> ''));