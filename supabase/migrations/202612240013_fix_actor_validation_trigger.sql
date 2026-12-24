-- Fix actor validation for tables that do not share the same actor columns.
-- Keep each NEW/OLD field access inside a table-specific branch because trigger
-- records expose only the columns of the table that fired the trigger.
create or replace function public.validate_record_actor_and_payer()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_table_name = 'weddings' then
    if tg_op = 'INSERT' and auth.uid() is not null
       and new.created_by is distinct from auth.uid() then
      raise exception 'Wedding creator must be the authenticated user.';
    elsif tg_op = 'UPDATE'
       and new.created_by is distinct from old.created_by then
      raise exception 'Original record creator cannot be changed.';
    end if;

  elsif tg_table_name in ('vendors', 'bookings', 'invitations') then
    if tg_op = 'INSERT' and auth.uid() is not null
       and new.created_by is distinct from auth.uid() then
      raise exception 'Record creator must be the authenticated user.';
    elsif tg_op = 'UPDATE'
       and new.created_by is distinct from old.created_by then
      raise exception 'Original record creator cannot be changed.';
    end if;

  elsif tg_table_name = 'payments' then
    if tg_op = 'INSERT' and auth.uid() is not null
       and new.recorded_by is distinct from auth.uid() then
      raise exception 'Payment recorder must be the authenticated user.';
    elsif tg_op = 'UPDATE'
       and new.recorded_by is distinct from old.recorded_by then
      raise exception 'Original payment recorder cannot be changed.';
    end if;

    if new.paid_by is not null and not exists (
      select 1 from public.wedding_members
      where wedding_id = new.wedding_id and user_id = new.paid_by
    ) then
      raise exception 'Payer must be a member of this wedding workspace.';
    end if;

  elsif tg_table_name = 'expenses' then
    if tg_op = 'INSERT' and auth.uid() is not null
       and new.recorded_by is distinct from auth.uid() then
      raise exception 'Expense recorder must be the authenticated user.';
    elsif tg_op = 'UPDATE'
       and new.recorded_by is distinct from old.recorded_by then
      raise exception 'Original expense recorder cannot be changed.';
    end if;

    if new.paid_by is not null and not exists (
      select 1 from public.wedding_members
      where wedding_id = new.wedding_id and user_id = new.paid_by
    ) then
      raise exception 'Payer must be a member of this wedding workspace.';
    end if;

  elsif tg_table_name = 'attachments' then
    if tg_op = 'INSERT' and auth.uid() is not null
       and new.uploaded_by is distinct from auth.uid() then
      raise exception 'Attachment uploader must be the authenticated user.';
    elsif tg_op = 'UPDATE'
       and new.uploaded_by is distinct from old.uploaded_by then
      raise exception 'Original attachment uploader cannot be changed.';
    end if;
  end if;

  return new;
end;
$$;
