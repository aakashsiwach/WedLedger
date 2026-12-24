-- Append-only audit events for core wedding finance records.
create or replace function public.capture_wedding_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  event_wedding uuid;
  event_entity uuid;
  event_action text;
begin
  if tg_op = 'DELETE' then
    event_wedding := old.wedding_id;
    event_entity := old.id;
    event_action := 'delete';
  else
    event_wedding := new.wedding_id;
    event_entity := new.id;
    event_action := lower(tg_op);
  end if;

  insert into public.audit_logs (wedding_id, actor_id, action, entity_type, entity_id, metadata)
  values (
    event_wedding,
    auth.uid(),
    event_action,
    tg_table_name,
    event_entity,
    jsonb_build_object('source', 'database_trigger')
  );
  if tg_op = 'DELETE' then\n    return old;\n  end if;\n  return new;
end;
$$;

create trigger audit_vendor_changes
after insert or update or delete on public.vendors
for each row execute function public.capture_wedding_audit_event();

create trigger audit_booking_changes
after insert or update or delete on public.bookings
for each row execute function public.capture_wedding_audit_event();

create trigger audit_payment_changes
after insert or update or delete on public.payments
for each row execute function public.capture_wedding_audit_event();

create trigger audit_expense_changes
after insert or update or delete on public.expenses
for each row execute function public.capture_wedding_audit_event();

create trigger audit_attachment_changes
after insert or delete on public.attachments
for each row execute function public.capture_wedding_audit_event();
