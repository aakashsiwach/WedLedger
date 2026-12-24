-- Use an administrator-controlled JWT app_metadata claim instead of a hard-coded
-- email address. Only trusted server-side/admin tooling can change app_metadata.
-- Set app_metadata.platform_admin = true for an explicitly approved platform admin.
create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'platform_admin', 'false') = 'true';
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;
