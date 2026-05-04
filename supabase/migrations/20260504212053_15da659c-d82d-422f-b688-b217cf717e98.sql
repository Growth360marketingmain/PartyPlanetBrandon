
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.recompute_category_counts() from public, anon, authenticated;
-- has_role is fine to be callable; it only returns booleans about the caller's own permissions used inside RLS
