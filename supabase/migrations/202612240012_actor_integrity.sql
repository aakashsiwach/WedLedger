-- Prevent API callers from spoofing the user who created or recorded financial records.
create or replace function public.validate_record_actor_and_payer()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and auth.uid() is not null then
    if tg_table_name = 'weddings' and new.created_by <> auth.uid() then
      raise exception 'Wedding creator must be the authenticated user.';
    elsif tg_table_name in ('vendors','bookings') and new.created_by <> auth.uid() then
      raise exception 'Record creator must be the authenticated user.';
    elsif tg_table_name = 'payments' and new.recorded_by <> auth.uid() then
      raise exception 'Payment recorder must be the authenticated user.';
    elsif tg_table_name = 'expenses' and new.recorded_by <> auth.uid() then
      raise exception 'Expense recorder must be the authenticated user.';
    elsif tg_table_name = 'attachments' and new.uploaded_by <> auth.uid() then
      raise exception 'Attachment uploader must be the authenticated user.';
    elsif tg_table_name = 'invitations' and new.created_by <> auth.uid() then
      raise exception 'Invitation creator must be the authenticated user.';
    end if;
  end if;

  if tg_table_name in ('payments','expenses') and new.paid_by is not null then
    if not exists (
      select 1 from public.wedding_members
      where wedding_id = new.wedding_id and user_id = new.paid_by
    ) then
      raise exception 'Payer must be a member of this wedding workspace.';
    end if;
  end if;

  if tg_op = 'UPDATE' then
    if tg_table_name in ('weddings','vendors','bookings','invitations') and new.created_by is distinct from old.created_by then
      raise exception 'Original record creator cannot be changed.';
    elsif tg_table_name = 'payments' and new.recorded_by is distinct from old.recorded_by then
      raise exception 'Original payment recorder cannot be changed.';
    elsif tg_table_name = 'expenses' and new.recorded_by is distinct from old.recorded_by then
      raise exception 'Original expense recorder cannot be changed.';
    elsif tg_table_name = 'attachments' and new.uploaded_by is distinct from old.uploaded_by then
      raise exception 'Original attachment uploader cannot be changed.';
    end if;
  end if;
  return new;
end;
$$;

create trigger validate_wedding_actor
before insert or update on public.weddings
for each row execute function public.validate_record_actor_and_payer();

create trigger validate_vendor_actor
before insert or update on public.vendors
for each row execute function public.validate_record_actor_and_payer();

create trigger validate_booking_actor
before insert or update on public.bookings
for each row execute function public.validate_record_actor_and_payer();

create trigger validate_payment_actor_and_payer
before insert or update on public.payments
for each row execute function public.validate_record_actor_and_payer();

create trigger validate_expense_actor_and_payer
before insert or update on public.expenses
for each row execute function public.validate_record_actor_and_payer();

create trigger validate_attachment_actor
before insert or update on public.attachments
for each row execute function public.validate_record_actor_and_payer();

create trigger validate_invitation_actor
before insert or update on public.invitations
for each row execute function public.validate_record_actor_and_payer();
