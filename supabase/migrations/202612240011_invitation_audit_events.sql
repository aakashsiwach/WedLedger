-- Log invitation creation, acceptance and revocation without ever exposing token hashes.
create or replace function public.capture_invitation_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  event_action text;
  event_wedding uuid;
  event_entity uuid;
  event_metadata jsonb;
begin
  if tg_op = 'DELETE' then
    event_action := 'invitation_revoke';
    event_wedding := old.wedding_id;
    event_entity := old.id;
    event_metadata := jsonb_build_object('email', old.email, 'role', old.role);
  else
    event_wedding := new.wedding_id;
    event_entity := new.id;
    if tg_op = 'INSERT' then
      event_action := 'invitation_create';
    elsif old.accepted_at is null and new.accepted_at is not null then
      event_action := 'invitation_accept';
    else
      event_action := 'invitation_update';
    end if;
    event_metadata := jsonb_build_object('email', new.email, 'role', new.role, 'expires_at', new.expires_at);
  end if;
  insert into public.audit_logs (wedding_id, actor_id, action, entity_type, entity_id, metadata)
  values (event_wedding, auth.uid(), event_action, 'invitations', event_entity, event_metadata);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger audit_invitation_changes
after insert or update or delete on public.invitations
for each row execute function public.capture_invitation_audit_event();
