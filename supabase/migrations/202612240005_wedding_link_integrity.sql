-- Enforce wedding ownership consistency for all linked records.
create or replace function public.validate_wedding_record_links()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  parent_wedding uuid;
begin
  if tg_table_name = 'vendors' and new.category_id is not null then
    select wedding_id into parent_wedding from public.categories where id = new.category_id;
    if parent_wedding is distinct from new.wedding_id then raise exception 'Vendor category must belong to the same wedding.'; end if;
  elsif tg_table_name = 'bookings' then
    select wedding_id into parent_wedding from public.vendors where id = new.vendor_id;
    if parent_wedding is distinct from new.wedding_id then raise exception 'Booking vendor must belong to the same wedding.'; end if;
  elsif tg_table_name = 'payments' then
    select wedding_id into parent_wedding from public.bookings where id = new.booking_id;
    if parent_wedding is distinct from new.wedding_id then raise exception 'Payment booking must belong to the same wedding.'; end if;
  elsif tg_table_name = 'expenses' then
    if new.vendor_id is not null then
      select wedding_id into parent_wedding from public.vendors where id = new.vendor_id;
      if parent_wedding is distinct from new.wedding_id then raise exception 'Expense vendor must belong to the same wedding.'; end if;
    end if;
    if new.category_id is not null then
      select wedding_id into parent_wedding from public.categories where id = new.category_id;
      if parent_wedding is distinct from new.wedding_id then raise exception 'Expense category must belong to the same wedding.'; end if;
    end if;
  elsif tg_table_name = 'attachments' then
    if new.vendor_id is not null then select wedding_id into parent_wedding from public.vendors where id = new.vendor_id;
    elsif new.booking_id is not null then select wedding_id into parent_wedding from public.bookings where id = new.booking_id;
    elsif new.payment_id is not null then select wedding_id into parent_wedding from public.payments where id = new.payment_id;
    elsif new.expense_id is not null then select wedding_id into parent_wedding from public.expenses where id = new.expense_id;
    end if;
    if parent_wedding is distinct from new.wedding_id then raise exception 'Attachment target must belong to the same wedding.'; end if;
  end if;
  return new;
end;
$$;

create trigger validate_vendor_category_wedding
before insert or update on public.vendors
for each row execute function public.validate_wedding_record_links();

create trigger validate_booking_vendor_wedding
before insert or update on public.bookings
for each row execute function public.validate_wedding_record_links();

create trigger validate_payment_booking_wedding
before insert or update on public.payments
for each row execute function public.validate_wedding_record_links();

create trigger validate_expense_links_wedding
before insert or update on public.expenses
for each row execute function public.validate_wedding_record_links();

create trigger validate_attachment_target_wedding
before insert or update on public.attachments
for each row execute function public.validate_wedding_record_links();
