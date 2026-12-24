-- Grant the explicitly designated platform administrator read-only access across all wedding workspaces.
-- This does not grant cross-workspace writes or expose service-role credentials to the browser.

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'aakashsiwach855@gmail.com';
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;

create policy "platform admin read all profiles"
on public.profiles for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all weddings"
on public.weddings for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all wedding members"
on public.wedding_members for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all categories"
on public.categories for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all vendors"
on public.vendors for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all bookings"
on public.bookings for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all payments"
on public.payments for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all expenses"
on public.expenses for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all attachments"
on public.attachments for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all invitations"
on public.invitations for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all audit logs"
on public.audit_logs for select to authenticated
using (public.is_platform_admin());

create policy "platform admin read all wedding files"
on storage.objects for select to authenticated
using (
  bucket_id = 'wedding-documents'
  and public.is_platform_admin()
);
