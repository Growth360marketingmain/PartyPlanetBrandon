
create table if not exists public.bouquet_customizer_config (
  id uuid primary key default gen_random_uuid(),
  field_key text not null unique,
  label text not null,
  help_text text,
  field_type text not null default 'select', -- select | multiselect | text | textarea | number | date | color
  required boolean not null default false,
  position integer not null default 100,
  enabled boolean not null default true,
  options jsonb not null default '[]'::jsonb, -- [{value,label,priceDelta?,swatch?}]
  config jsonb not null default '{}'::jsonb, -- {min,max,placeholder,multiline,etc}
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bouquet_customizer_config enable row level security;

create policy "Customizer config readable by everyone"
  on public.bouquet_customizer_config for select using (true);

create policy "Admins manage customizer config"
  on public.bouquet_customizer_config for all
  using (has_role(auth.uid(), 'admin'::app_role))
  with check (has_role(auth.uid(), 'admin'::app_role));

create trigger trg_bouquet_customizer_config_updated_at
  before update on public.bouquet_customizer_config
  for each row execute function public.set_updated_at();

-- Seed sensible defaults
insert into public.bouquet_customizer_config (field_key, label, help_text, field_type, required, position, options, config) values
('bouquet_size', 'Bouquet Size', 'How big should it be?', 'select', true, 10,
  '[{"value":"small","label":"Small (5 balloons)","priceDelta":0},{"value":"medium","label":"Medium (9 balloons)","priceDelta":15},{"value":"large","label":"Large (15 balloons)","priceDelta":30},{"value":"xlarge","label":"XL (25 balloons)","priceDelta":60}]'::jsonb,
  '{}'::jsonb),
('balloon_count', 'Number of Balloons', 'Or pick a custom count', 'number', false, 20, '[]'::jsonb,
  '{"min":3,"max":50,"placeholder":"e.g. 12"}'::jsonb),
('latex_colors', 'Latex Balloon Colors', 'Pick up to 4 colors', 'multiselect', false, 30,
  '[{"value":"red","label":"Red","swatch":"#dc2626"},{"value":"pink","label":"Pink","swatch":"#ec4899"},{"value":"orange","label":"Orange","swatch":"#f97316"},{"value":"yellow","label":"Yellow","swatch":"#eab308"},{"value":"green","label":"Green","swatch":"#16a34a"},{"value":"blue","label":"Blue","swatch":"#2563eb"},{"value":"purple","label":"Purple","swatch":"#9333ea"},{"value":"white","label":"White","swatch":"#ffffff"},{"value":"black","label":"Black","swatch":"#111827"},{"value":"silver","label":"Silver","swatch":"#cbd5e1"},{"value":"gold","label":"Gold","swatch":"#d4af37"},{"value":"rose-gold","label":"Rose Gold","swatch":"#e8b4a0"}]'::jsonb,
  '{"max":4}'::jsonb),
('accent_colors', 'Accent Colors', 'Optional secondary colors', 'multiselect', false, 40,
  '[{"value":"silver","label":"Silver","swatch":"#cbd5e1"},{"value":"gold","label":"Gold","swatch":"#d4af37"},{"value":"rose-gold","label":"Rose Gold","swatch":"#e8b4a0"},{"value":"confetti","label":"Confetti","swatch":"#fbbf24"}]'::jsonb,
  '{"max":2}'::jsonb),
('balloon_types', 'Balloon Types', 'Mix of styles to include', 'multiselect', false, 50,
  '[{"value":"latex","label":"Latex","priceDelta":0},{"value":"foil","label":"Foil","priceDelta":3},{"value":"confetti","label":"Confetti","priceDelta":2},{"value":"bubble","label":"Bubble","priceDelta":5},{"value":"chrome","label":"Chrome","priceDelta":2}]'::jsonb,
  '{}'::jsonb),
('foil_choice', 'Foil Balloon Shape', 'Optional centerpiece foil', 'select', false, 60,
  '[{"value":"none","label":"No foil","priceDelta":0},{"value":"star","label":"Star","priceDelta":4},{"value":"heart","label":"Heart","priceDelta":4},{"value":"number","label":"Number (specify below)","priceDelta":6},{"value":"letter","label":"Letter (specify below)","priceDelta":6}]'::jsonb,
  '{}'::jsonb),
('age_number', 'Age Number', 'For birthday bouquets (0–120)', 'number', false, 70, '[]'::jsonb,
  '{"min":0,"max":120,"placeholder":"e.g. 30"}'::jsonb),
('theme', 'Theme', 'Pick a vibe', 'select', false, 80,
  '[{"value":"birthday","label":"Birthday"},{"value":"baby-shower","label":"Baby Shower"},{"value":"wedding","label":"Wedding"},{"value":"graduation","label":"Graduation"},{"value":"anniversary","label":"Anniversary"},{"value":"retirement","label":"Retirement"},{"value":"get-well","label":"Get Well"},{"value":"congratulations","label":"Congratulations"},{"value":"other","label":"Other"}]'::jsonb,
  '{}'::jsonb),
('occasion', 'Occasion', 'Optional', 'text', false, 90, '[]'::jsonb,
  '{"placeholder":"e.g. 50th surprise party"}'::jsonb),
('message', 'Name / Message', 'What should it say?', 'text', false, 100, '[]'::jsonb,
  '{"placeholder":"e.g. Happy Birthday Mom!","max":120}'::jsonb),
('add_ons', 'Add-Ons', 'Extras to include', 'multiselect', false, 110,
  '[{"value":"weighted-base","label":"Weighted Base","priceDelta":5},{"value":"premium-ribbon","label":"Premium Ribbon","priceDelta":3},{"value":"greeting-card","label":"Greeting Card","priceDelta":4},{"value":"chocolates","label":"Chocolates","priceDelta":12},{"value":"plush","label":"Plush Toy","priceDelta":15},{"value":"flowers","label":"Fresh Flowers","priceDelta":20}]'::jsonb,
  '{}'::jsonb),
('fulfillment', 'Delivery or Pickup', '', 'select', true, 120,
  '[{"value":"pickup","label":"Pickup in store","priceDelta":0},{"value":"delivery","label":"Local delivery","priceDelta":15}]'::jsonb,
  '{}'::jsonb),
('fulfillment_date', 'Pickup / Delivery Date', '', 'date', true, 130, '[]'::jsonb, '{}'::jsonb),
('special_instructions', 'Special Instructions', 'Anything else we should know?', 'textarea', false, 200, '[]'::jsonb,
  '{"placeholder":"Color preferences, allergies, drop-off notes…"}'::jsonb)
on conflict (field_key) do nothing;
