-- Membership changes must go through the invitation flow. Only trusted
-- SECURITY DEFINER database functions create memberships.
drop policy if exists "admins manage membership" on public.wedding_members;

create policy "admins update membership"
on public.wedding_members for update
using (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[]))
with check (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[]));

create policy "admins delete non-owner membership"
on public.wedding_members for delete
using (
  role <> 'owner'
  and public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[])
);

revoke insert on public.wedding_members from authenticated;

create or replace function public.protect_wedding_owner_membership()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  original_owner uuid;
begin
  if tg_op = 'DELETE' then
    if old.role = 'owner' then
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

create trigger protect_wedding_owner_membership
before insert or update or delete on public.wedding_members
for each row execute function public.protect_wedding_owner_membership();

create unique index if not exists wedding_members_one_owner_per_wedding
on public.wedding_members(wedding_id)
where role = 'owner';

-- Align attachment metadata deletion with private Storage deletion permissions.
drop policy if exists "editors manage attachments" on public.attachments;

create policy "editors insert attachments"
on public.attachments for insert
to authenticated
with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "editors update attachments"
on public.attachments for update
to authenticated
using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]))
with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "admins delete attachments"
on public.attachments for delete
to authenticated
using (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[]));
