-- Prevent accidental overpayments and duplicate transaction references.
create or replace function public.validate_booking_payment_balance()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  booking_total bigint;
  booking_status text;
  already_paid bigint;
begin
  if new.status <> 'posted' then
    return new;
  end if;

  select agreed_amount_paise, status into booking_total, booking_status
  from public.bookings
  where id = new.booking_id and wedding_id = new.wedding_id
  for update;

  if booking_status not in ('booked', 'completed') then
    raise exception 'Payments can only be recorded against booked or completed agreements.';
  end if;

  select coalesce(sum(amount_paise), 0) into already_paid
  from public.payments
  where booking_id = new.booking_id
    and wedding_id = new.wedding_id
    and status = 'posted'
    and (tg_op = 'INSERT' or id <> new.id);

  if already_paid + new.amount_paise > booking_total then
    raise exception 'Payment exceeds the booking balance. Remaining amount is % paise.', greatest(booking_total - already_paid, 0);
  end if;
  return new;
end;
$$;

create trigger validate_payment_booking_balance
before insert or update on public.payments
for each row execute function public.validate_booking_payment_balance();

create unique index payments_reference_unique
on public.payments(wedding_id, method, reference)
where reference is not null and length(trim(reference)) > 0;
