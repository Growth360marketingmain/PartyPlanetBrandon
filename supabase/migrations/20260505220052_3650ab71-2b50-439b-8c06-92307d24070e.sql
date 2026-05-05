-- Slot template (shared across all customizable bouquets — universal layout)
CREATE TABLE public.bouquet_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_key text NOT NULL UNIQUE,
  label text NOT NULL,
  slot_type text NOT NULL,        -- 'topper' | 'latex' | 'foil' | 'bag'
  position integer NOT NULL DEFAULT 0,
  row_index integer NOT NULL DEFAULT 0,
  col_index integer NOT NULL DEFAULT 0,
  required boolean NOT NULL DEFAULT false,
  optional_label text,             -- e.g. 'OPTIONAL'
  helper_text text,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bouquet_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Slots readable by everyone" ON public.bouquet_slots
  FOR SELECT USING (true);
CREATE POLICY "Admins manage slots" ON public.bouquet_slots
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Curated items per slot (links to a Woo product by woo_id)
CREATE TABLE public.bouquet_slot_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id uuid NOT NULL REFERENCES public.bouquet_slots(id) ON DELETE CASCADE,
  woo_product_id bigint NOT NULL,
  position integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slot_id, woo_product_id)
);

ALTER TABLE public.bouquet_slot_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Slot items readable by everyone" ON public.bouquet_slot_items
  FOR SELECT USING (true);
CREATE POLICY "Admins manage slot items" ON public.bouquet_slot_items
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_bouquet_slot_items_slot ON public.bouquet_slot_items(slot_id);

-- Seed the universal 6-slot template (matches the reference screenshot layout)
INSERT INTO public.bouquet_slots
  (slot_key, label, slot_type, position, row_index, col_index, required, optional_label, helper_text)
VALUES
  ('topper',  'Topper Balloon', 'topper', 10, 0, 0, true,  NULL,
   'A foil balloon (often the message: Happy Birthday, Congrats, etc.)'),
  ('latex_1', 'Latex Balloon',  'latex',  20, 0, 1, true,  NULL,
   'Pick a color/finish for the first latex balloon'),
  ('foil_1',  'Extra Foil',     'foil',   30, 1, 0, false, 'OPTIONAL',
   'Add another foil balloon to make it pop'),
  ('latex_2', 'Latex Balloon',  'latex',  40, 1, 1, true,  NULL,
   'Pick a color/finish for the second latex balloon'),
  ('foil_2',  'Extra Foil',     'foil',   50, 2, 0, false, 'OPTIONAL',
   'Add a second optional foil'),
  ('bag',     'Transport Bag',  'bag',    60, 2, 1, false, 'OPTIONAL',
   'Local pick-up only — keeps the bouquet pristine on the way home');

CREATE TRIGGER set_bouquet_slots_updated_at
  BEFORE UPDATE ON public.bouquet_slots
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
