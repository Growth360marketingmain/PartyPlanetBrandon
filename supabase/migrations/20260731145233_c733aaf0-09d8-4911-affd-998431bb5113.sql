CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  owner_notified boolean not null default false,
  owner_error text,
  created_at timestamptz not null default now()
);
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "contact_submissions_no_public_access" ON public.contact_submissions;
CREATE POLICY "contact_submissions_no_public_access" ON public.contact_submissions FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);