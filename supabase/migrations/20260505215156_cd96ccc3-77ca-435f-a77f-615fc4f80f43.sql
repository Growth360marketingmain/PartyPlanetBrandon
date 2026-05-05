-- Universal bouquet customizer template:
-- Size (required) → Colors (1–5 from 15 Color Families) → Theme (optional)
-- → Add-ons (optional) → Message (optional)
-- Fulfillment + date stay required so the team knows when/how to deliver.

DELETE FROM public.bouquet_customizer_config;

INSERT INTO public.bouquet_customizer_config
  (field_key, label, help_text, field_type, required, position, enabled, options, config)
VALUES
  ('bouquet_size', 'Bouquet Size',
   'Choose how big you want your bouquet. Pricing adjusts automatically.',
   'select', true, 10, true,
   '[
     {"label":"Small (5 balloons)","value":"small","priceDelta":0},
     {"label":"Medium (9 balloons)","value":"medium","priceDelta":15},
     {"label":"Large (15 balloons)","value":"large","priceDelta":30},
     {"label":"XL (25 balloons)","value":"xlarge","priceDelta":60}
   ]'::jsonb,
   '{}'::jsonb),

  ('colors', 'Colors',
   'Pick up to 5 colors. We''ll mix them throughout your bouquet.',
   'multiselect', true, 20, true,
   '[
     {"label":"Red","value":"red","swatch":"#dc2626"},
     {"label":"Pink","value":"pink","swatch":"#ec4899"},
     {"label":"Orange","value":"orange","swatch":"#f97316"},
     {"label":"Yellow","value":"yellow","swatch":"#eab308"},
     {"label":"Green","value":"green","swatch":"#16a34a"},
     {"label":"Blue","value":"blue","swatch":"#2563eb"},
     {"label":"Purple","value":"purple","swatch":"#9333ea"},
     {"label":"Black","value":"black","swatch":"#111827"},
     {"label":"White","value":"white","swatch":"#f8fafc"},
     {"label":"Brown","value":"brown","swatch":"#78350f"},
     {"label":"Gold","value":"gold","swatch":"#d4af37"},
     {"label":"Silver","value":"silver","swatch":"#cbd5e1"},
     {"label":"Rose Gold","value":"rose-gold","swatch":"#e8b4a0"},
     {"label":"Pastel Mix","value":"pastel","swatch":"#fbcfe8"},
     {"label":"Multi / Rainbow","value":"multi","swatch":"#fbbf24"}
   ]'::jsonb,
   '{"min":1,"max":5}'::jsonb),

  ('theme', 'Theme',
   'Optional — helps us pick complementary foils or accents.',
   'select', false, 30, true,
   '[
     {"label":"Birthday","value":"birthday"},
     {"label":"Baby Shower","value":"baby-shower"},
     {"label":"Gender Reveal","value":"gender-reveal"},
     {"label":"Wedding","value":"wedding"},
     {"label":"Anniversary","value":"anniversary"},
     {"label":"Graduation","value":"graduation"},
     {"label":"Retirement","value":"retirement"},
     {"label":"Get Well","value":"get-well"},
     {"label":"Congratulations","value":"congratulations"},
     {"label":"Holiday","value":"holiday"},
     {"label":"Other / No theme","value":"other"}
   ]'::jsonb,
   '{}'::jsonb),

  ('add_ons', 'Add-Ons',
   'Optional extras to make it extra special.',
   'multiselect', false, 40, true,
   '[
     {"label":"Weighted Base","value":"weighted-base","priceDelta":5},
     {"label":"Premium Ribbon","value":"premium-ribbon","priceDelta":3},
     {"label":"Greeting Card","value":"greeting-card","priceDelta":4},
     {"label":"Chocolates","value":"chocolates","priceDelta":12},
     {"label":"Plush Toy","value":"plush","priceDelta":15},
     {"label":"Fresh Flowers","value":"flowers","priceDelta":20}
   ]'::jsonb,
   '{}'::jsonb),

  ('message', 'Card Message',
   'Optional — we''ll print this on a card included with the bouquet.',
   'textarea', false, 50, true,
   '[]'::jsonb,
   '{"placeholder":"e.g. Happy 30th, Sarah! Love, the team","max":250}'::jsonb),

  ('fulfillment', 'Delivery or Pickup',
   NULL, 'select', true, 60, true,
   '[
     {"label":"Pickup in store","value":"pickup","priceDelta":0},
     {"label":"Local delivery","value":"delivery","priceDelta":15}
   ]'::jsonb,
   '{}'::jsonb),

  ('fulfillment_date', 'Pickup / Delivery Date',
   NULL, 'date', true, 70, true,
   '[]'::jsonb,
   '{}'::jsonb);
