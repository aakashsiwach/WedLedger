-- Include workspace and collaborator changes in the family activity history.
create or replace function public.capture_workspace_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  event_wedding uuid;
  event_entity uuid;
  event_action text;
  event_metadata jsonb;
begin
  if tg_table_name = 'weddings' then
    if tg_op = 'DELETE' then
      event_wedding := old.id;
      event_entity := old.id;
      event_action := 'delete';
      event_metadata := jsonb_build_object('name', old.name);
    else
      event_wedding := new.id;
      event_entity := new.id;
      event_action := lower(tg_op);
      event_metadata := jsonb_build_object('name', new.name, 'status', new.status);
    end if;
  else
    if tg_op = 'DELETE' then
      event_wedding := old.wedding_id;
      event_entity := old.id;
      event_action := 'member_delete';
      event_metadata := jsonb_build_object('user_id', old.user_id, 'role', old.role);
    else
      event_wedding := new.wedding_id;
      event_entity := new.id;
      event_action := case when tg_op = 'INSERT' then 'member_add' else 'member_update' end;
      event_metadata := jsonb_build_object('user_id', new.user_id, 'role', new.role);
    end if;
  end if;

  insert into public.audit_logs (wedding_id, actor_id, action, entity_type, entity_id, metadata)
  values (event_wedding, auth.uid(), event_action, tg_table_name, event_entity, event_metadata);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger audit_wedding_workspace_changes
after insert or update or delete on public.weddings
for each row execute function public.capture_workspace_audit_event();

create trigger audit_wedding_member_changes
after insert or update or delete on public.wedding_members
for each row execute function public.capture_workspace_audit_event();
