-- Preserve immutable before/after snapshots for every booking amendment.
-- The existing audit log is append-only to workspace users through RLS; this
-- trigger records the database row images so changes cannot be reconstructed
-- from mutable application form data later.
create or replace function public.capture_booking_amendment_snapshot()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  changed_fields jsonb;
begin
  if tg_op <> 'UPDATE' then
    return coalesce(new, old);
  end if;

  select coalesce(jsonb_object_agg(key, jsonb_build_object('before', old_value, 'after', new_value)), '{}'::jsonb)
    into changed_fields
  from (
    select coalesce(n.key, o.key) as key,
           o.value as old_value,
           n.value as new_value
    from jsonb_each(to_jsonb(old)) o
    full outer join jsonb_each(to_jsonb(new)) n on n.key = o.key
    where o.value is distinct from n.value
  ) changes;

  if changed_fields = '{}'::jsonb then
    return new;
  end if;

  insert into public.audit_logs (
    wedding_id, actor_id, action, entity_type, entity_id, metadata
  ) values (
    new.wedding_id,
    auth.uid(),
    'amend',
    'bookings',
    new.id,
    jsonb_build_object(
      'source', 'database_trigger',
      'before', to_jsonb(old),
      'after', to_jsonb(new),
      'changed_fields', changed_fields
    )
  );

  return new;
end;
$$;

drop trigger if exists audit_booking_changes on public.bookings;
create trigger audit_booking_changes
after update on public.bookings
for each row execute function public.capture_booking_amendment_snapshot();
