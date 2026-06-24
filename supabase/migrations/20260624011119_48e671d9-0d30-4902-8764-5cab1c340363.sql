
create table public.delivery_bookings (
  id uuid primary key default gen_random_uuid(),
  delivery_date date not null,
  window_start time not null,
  window_end time not null,
  status text not null default 'reserved',
  customer_name text,
  customer_email text,
  customer_phone text,
  address text,
  city text,
  state text,
  postal_code text,
  distance_miles numeric(6,2),
  price_cents integer,
  woo_order_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index delivery_bookings_active_slot_idx
  on public.delivery_bookings (delivery_date, window_start)
  where status in ('reserved','confirmed');

create index delivery_bookings_date_idx on public.delivery_bookings (delivery_date);

grant select on public.delivery_bookings to anon, authenticated;
grant all on public.delivery_bookings to service_role;

alter table public.delivery_bookings enable row level security;

create policy "Public can view active delivery bookings"
  on public.delivery_bookings for select
  using (status in ('reserved','confirmed'));

create trigger delivery_bookings_set_updated_at
  before update on public.delivery_bookings
  for each row execute function public.set_updated_at();
