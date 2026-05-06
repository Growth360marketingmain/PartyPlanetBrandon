
create table if not exists public.bouquet_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  base_image_url text not null,
  canvas_w integer not null default 1000,
  canvas_h integer not null default 1000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bouquet_templates enable row level security;

create policy "Templates readable by everyone"
  on public.bouquet_templates for select using (true);

create policy "Admins manage templates"
  on public.bouquet_templates for all
  using (has_role(auth.uid(),'admin'))
  with check (has_role(auth.uid(),'admin'));

create trigger trg_bouquet_templates_updated_at
  before update on public.bouquet_templates
  for each row execute function public.set_updated_at();

create table if not exists public.bouquet_template_slots (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.bouquet_templates(id) on delete cascade,
  slot_key text not null,
  accepts text not null check (accepts in ('topper','latex','weight','foil_side')),
  x integer not null default 500,
  y integer not null default 500,
  w integer not null default 200,
  h integer not null default 200,
  rotation real not null default 0,
  z_index integer not null default 0,
  clip_shape text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(template_id, slot_key)
);

create index if not exists idx_template_slots_template on public.bouquet_template_slots(template_id);

alter table public.bouquet_template_slots enable row level security;

create policy "Template slots readable by everyone"
  on public.bouquet_template_slots for select using (true);

create policy "Admins manage template slots"
  on public.bouquet_template_slots for all
  using (has_role(auth.uid(),'admin'))
  with check (has_role(auth.uid(),'admin'));

create trigger trg_bouquet_template_slots_updated_at
  before update on public.bouquet_template_slots
  for each row execute function public.set_updated_at();

alter table public.bouquet_rules
  add column if not exists template_slug text;
