-- Ensure the wedding creator can receive the owner membership even while
-- wedding_members RLS is enabled and no membership exists yet.
create or replace function public.create_wedding_owner_membership()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.wedding_members (wedding_id, user_id, role)
  values (new.id, new.created_by, 'owner');
  return new;
end;
$$;

-- Audit records are written by SECURITY DEFINER database triggers. Do not let
-- authenticated clients forge or rewrite activity history through the API.
revoke insert, update, delete on public.audit_logs from authenticated;
drop policy if exists "editors insert audit logs" on public.audit_logs;
