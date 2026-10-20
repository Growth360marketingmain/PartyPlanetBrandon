alter table public.delivery_bookings add column if not exists expires_at timestamptz;
alter table public.delivery_bookings alter column expires_at set default (now() + interval '30 minutes');
update public.delivery_bookings set expires_at = created_at + interval '30 minutes'
  where status = 'reserved' and woo_order_id is null and expires_at is null;
update public.delivery_bookings set status = 'expired'
  where status = 'reserved' and expires_at is not null and expires_at < now();
create index if not exists delivery_bookings_expiry_idx on public.delivery_bookings (status, expires_at);