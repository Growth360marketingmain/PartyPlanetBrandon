
-- =========================================================
-- AUTH: profiles + roles
-- =========================================================
create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = user_id);
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = user_id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "Users can view their own roles"
  on public.user_roles for select using (auth.uid() = user_id);
create policy "Admins can view all roles"
  on public.user_roles for select using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can manage roles"
  on public.user_roles for all using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.email));
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- WOO CATEGORIES
-- =========================================================
create table public.woo_categories (
  id bigint primary key,                  -- WooCommerce category id
  name text not null,
  slug text not null unique,
  parent_id bigint,
  description text,
  image_url text,
  menu_order int not null default 0,
  ancestor_ids bigint[] not null default '{}'::bigint[],
  ancestor_slugs text[] not null default '{}'::text[],
  ancestor_names text[] not null default '{}'::text[],
  depth int not null default 0,
  product_count int not null default 0,
  descendant_product_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.woo_categories enable row level security;

create policy "Categories are viewable by everyone"
  on public.woo_categories for select using (true);

create index idx_woo_categories_parent on public.woo_categories(parent_id);
create index idx_woo_categories_slug on public.woo_categories(slug);
create index idx_woo_categories_ancestor_ids on public.woo_categories using gin(ancestor_ids);

create trigger trg_woo_categories_updated
  before update on public.woo_categories
  for each row execute function public.set_updated_at();

-- =========================================================
-- PRODUCTS
-- =========================================================
create table public.products (
  id uuid primary key default gen_random_uuid(),
  woo_id bigint not null unique,
  name text not null,
  slug text not null unique,
  product_type text,                       -- simple | variable | grouped | external
  status text,                             -- publish | draft | ...
  catalog_visibility text,                 -- visible | catalog | search | hidden
  stock_status text,                       -- instock | outofstock | onbackorder
  price numeric(12,2),
  regular_price numeric(12,2),
  sale_price numeric(12,2),
  on_sale boolean not null default false,
  featured boolean not null default false,
  short_description text,
  main_image_url text,
  main_image_alt text,
  category_ids bigint[] not null default '{}'::bigint[],
  category_slugs text[] not null default '{}'::text[],
  category_names text[] not null default '{}'::text[],
  category_paths text[] not null default '{}'::text[],
  primary_category_id bigint,
  primary_category_slug text,
  total_sales int not null default 0,
  date_created timestamptz,
  date_modified timestamptz,
  full_payload jsonb,                      -- full WooCommerce object for PDP
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;

create policy "Products are viewable by everyone"
  on public.products for select using (true);

create index idx_products_status on public.products(status);
create index idx_products_visibility on public.products(catalog_visibility);
create index idx_products_stock on public.products(stock_status);
create index idx_products_price on public.products(price);
create index idx_products_featured on public.products(featured) where featured = true;
create index idx_products_on_sale on public.products(on_sale) where on_sale = true;
create index idx_products_date_created on public.products(date_created desc);
create index idx_products_total_sales on public.products(total_sales desc);
create index idx_products_category_ids on public.products using gin(category_ids);
create index idx_products_category_slugs on public.products using gin(category_slugs);
create extension if not exists pg_trgm;
create index idx_products_name_trgm on public.products using gin(name gin_trgm_ops);

create trigger trg_products_updated
  before update on public.products
  for each row execute function public.set_updated_at();

-- =========================================================
-- SYNC RUNS LOG
-- =========================================================
create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,                      -- 'full' | 'webhook' | 'manual' | 'incremental'
  status text not null,                    -- 'running' | 'success' | 'error'
  products_synced int not null default 0,
  categories_synced int not null default 0,
  duration_ms int,
  error_message text,
  triggered_by uuid,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
alter table public.sync_runs enable row level security;

create policy "Admins can view sync runs"
  on public.sync_runs for select
  using (public.has_role(auth.uid(), 'admin'));

-- =========================================================
-- COUNT RECOMPUTE HELPER
-- =========================================================
create or replace function public.recompute_category_counts()
returns void language plpgsql security definer set search_path = public as $$
begin
  -- direct counts
  update public.woo_categories c
     set product_count = coalesce(d.cnt, 0)
    from (
      select unnest(p.category_ids) as cid, count(*) as cnt
        from public.products p
       where p.status = 'publish' and p.catalog_visibility in ('visible','catalog')
       group by 1
    ) d
   where c.id = d.cid;
  update public.woo_categories set product_count = 0
   where id not in (
     select distinct unnest(category_ids) from public.products
      where status = 'publish' and catalog_visibility in ('visible','catalog')
   );

  -- descendant counts (a product belongs to a cat OR any of its descendants)
  update public.woo_categories c
     set descendant_product_count = coalesce(d.cnt, 0)
    from (
      select c2.id as cid, count(distinct p.id) as cnt
        from public.woo_categories c2
        left join public.products p
          on p.status = 'publish'
         and p.catalog_visibility in ('visible','catalog')
         and (
           c2.id = any(p.category_ids)
           or exists (
             select 1 from public.woo_categories cc
              where cc.id = any(p.category_ids)
                and c2.id = any(cc.ancestor_ids)
           )
         )
       group by c2.id
    ) d
   where c.id = d.cid;
end; $$;
