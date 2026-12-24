-- Permit ON DELETE CASCADE when a wedding itself is deleted, while still
-- preventing users from removing the owner membership of an existing workspace.
create or replace function public.protect_wedding_owner_membership()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  original_owner uuid;
begin
  if tg_op = 'DELETE' then
    if old.role = 'owner' and exists (
      select 1 from public.weddings where id = old.wedding_id
    ) then
      raise exception 'The workspace owner membership cannot be deleted.';
    end if;
    return old;
  end if;

  if tg_op = 'UPDATE' and old.role = 'owner'
     and (new.role is distinct from old.role
       or new.user_id is distinct from old.user_id
       or new.wedding_id is distinct from old.wedding_id) then
    raise exception 'The workspace owner membership cannot be changed.';
  end if;

  if new.role = 'owner' then
    select created_by into original_owner
    from public.weddings
    where id = new.wedding_id;

    if new.user_id is distinct from original_owner then
      raise exception 'Only the original workspace creator can be its owner.';
    end if;
  end if;

  return new;
end;
$$;
