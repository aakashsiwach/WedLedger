-- Atomic workspace ownership transfer and admin continuity safeguards.
create or replace function public.transfer_wedding_owner(target_member_id uuid, target_wedding_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_owner_id uuid;
  target_user_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select user_id into current_owner_id
  from public.wedding_members
  where wedding_id = target_wedding_id and user_id = auth.uid() and role = 'owner'
  for update;

  if current_owner_id is null then
    raise exception 'Only the current wedding owner can transfer ownership' using errcode = '42501';
  end if;

  select user_id into target_user_id
  from public.wedding_members
  where id = target_member_id and wedding_id = target_wedding_id and user_id <> current_owner_id
  for update;

  if target_user_id is null then
    raise exception 'Transfer target must be another existing member of this wedding';
  end if;

  -- Demote the current owner first to avoid violating any partial unique owner index.
  update public.wedding_members
  set role = 'admin'
  where wedding_id = target_wedding_id and user_id = current_owner_id;

  update public.wedding_members
  set role = 'owner'
  where id = target_member_id and wedding_id = target_wedding_id;

  update public.weddings
  set created_by = target_user_id, updated_at = now()
  where id = target_wedding_id;
end;
$$;

revoke all on function public.transfer_wedding_owner(uuid, uuid) from public;
grant execute on function public.transfer_wedding_owner(uuid, uuid) to authenticated;
