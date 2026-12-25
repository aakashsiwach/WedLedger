-- Prevent removing/demoting the final administrator, including concurrent requests.
create or replace function public.prevent_last_wedding_admin()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  admin_count integer;
begin
  if old.role <> 'admin' then
    if tg_op = 'DELETE' then return old; else return new; end if;
  end if;

  if tg_op = 'UPDATE' and new.role = 'admin' then
    return new;
  end if;

  -- Serialize role changes/removals for one wedding so concurrent requests cannot
  -- both observe two admins and leave the workspace with none.
  perform 1 from public.weddings where id = old.wedding_id for update;

  select count(*) into admin_count
  from public.wedding_members
  where wedding_id = old.wedding_id and role = 'admin';

  if admin_count <= 1 then
    raise exception 'A wedding must retain at least one administrator. Promote another member first.'
      using errcode = '23514';
  end if;

  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

revoke all on function public.prevent_last_wedding_admin() from public;

drop trigger if exists wedding_members_prevent_last_admin on public.wedding_members;
create trigger wedding_members_prevent_last_admin
before update of role or delete on public.wedding_members
for each row execute function public.prevent_last_wedding_admin();
