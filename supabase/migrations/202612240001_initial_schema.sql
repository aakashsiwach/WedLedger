create extension if not exists pgcrypto;

create type public.wedding_role as enum ('owner', 'admin', 'member', 'viewer');
create type public.record_status as enum ('active', 'archived');
create type public.booking_status as enum ('draft', 'booked', 'completed', 'cancelled');
create type public.payment_status as enum ('pending', 'posted', 'reversed');
create type public.payment_method as enum ('cash', 'upi', 'paytm', 'bank_transfer', 'card', 'cheque', 'other');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  event_date date,
  budget_paise bigint check (budget_paise is null or budget_paise >= 0),
  currency char(3) not null default 'INR',
  status public.record_status not null default 'active',
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wedding_members (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.wedding_role not null default 'member',
  joined_at timestamptz not null default now(),
  unique (wedding_id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('vendor', 'expense', 'both')),
  created_at timestamptz not null default now(),
  unique (wedding_id, name, kind)
);

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  category_id uuid references public.categories(id),
  contact_person text,
  phone text,
  email text,
  address text,
  notes text,
  status public.record_status not null default 'active',
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id),
  title text not null,
  description text,
  agreed_amount_paise bigint not null check (agreed_amount_paise >= 0),
  booking_date date,
  due_date date,
  status public.booking_status not null default 'booked',
  notes text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  booking_id uuid not null references public.bookings(id),
  amount_paise bigint not null check (amount_paise > 0),
  paid_at date not null,
  method public.payment_method not null,
  reference text,
  paid_by uuid references public.profiles(id),
  recorded_by uuid not null references public.profiles(id),
  status public.payment_status not null default 'posted',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  vendor_id uuid references public.vendors(id),
  category_id uuid references public.categories(id),
  title text not null,
  description text,
  amount_paise bigint not null check (amount_paise >= 0),
  expense_date date not null default current_date,
  paid_by uuid references public.profiles(id),
  recorded_by uuid not null references public.profiles(id),
  payment_method public.payment_method,
  status text not null default 'paid' check (status in ('planned', 'paid', 'reimbursed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  vendor_id uuid references public.vendors(id),
  booking_id uuid references public.bookings(id),
  payment_id uuid references public.payments(id),
  expense_id uuid references public.expenses(id),
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  description text,
  uploaded_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  constraint attachment_has_target check (
    num_nonnulls(vendor_id, booking_id, payment_id, expense_id) = 1
  )
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  email text not null,
  role public.wedding_role not null check (role in ('admin', 'member', 'viewer')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index wedding_members_user_idx on public.wedding_members(user_id, wedding_id);
create index vendors_wedding_status_name_idx on public.vendors(wedding_id, status, name);
create index bookings_wedding_vendor_status_idx on public.bookings(wedding_id, vendor_id, status);
create index payments_wedding_booking_date_idx on public.payments(wedding_id, booking_id, paid_at);
create index expenses_wedding_date_category_idx on public.expenses(wedding_id, expense_date, category_id);
create index attachments_wedding_created_idx on public.attachments(wedding_id, created_at);
create index audit_logs_wedding_created_idx on public.audit_logs(wedding_id, created_at desc);

create or replace function public.is_wedding_member(target_wedding uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.wedding_members wm
    where wm.wedding_id = target_wedding and wm.user_id = auth.uid()
  );
$$;

create or replace function public.has_wedding_role(target_wedding uuid, allowed_roles public.wedding_role[])
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.wedding_members wm
    where wm.wedding_id = target_wedding
      and wm.user_id = auth.uid()
      and wm.role = any(allowed_roles)
  );
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

create or replace function public.create_wedding_owner_membership()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.wedding_members (wedding_id, user_id, role)
  values (new.id, new.created_by, 'owner');
  return new;
end;
$$;

create trigger on_wedding_created
  after insert on public.weddings
  for each row execute procedure public.create_wedding_owner_membership();

alter table public.profiles enable row level security;
alter table public.weddings enable row level security;
alter table public.wedding_members enable row level security;
alter table public.categories enable row level security;
alter table public.vendors enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.expenses enable row level security;
alter table public.attachments enable row level security;
alter table public.invitations enable row level security;
alter table public.audit_logs enable row level security;

create policy "profile self read" on public.profiles for select using (id = auth.uid());
create policy "profile self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "wedding members can read workspace" on public.weddings for select using (public.is_wedding_member(id));
create policy "authenticated users create wedding" on public.weddings for insert to authenticated with check (created_by = auth.uid());
create policy "admins update wedding" on public.weddings for update using (public.has_wedding_role(id, array['owner','admin']::public.wedding_role[])) with check (public.has_wedding_role(id, array['owner','admin']::public.wedding_role[]));

create policy "members read membership" on public.wedding_members for select using (public.is_wedding_member(wedding_id));
create policy "admins manage membership" on public.wedding_members for all using (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[]));

create policy "members read categories" on public.categories for select using (public.is_wedding_member(wedding_id));
create policy "editors manage categories" on public.categories for all using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "members read vendors" on public.vendors for select using (public.is_wedding_member(wedding_id));
create policy "editors manage vendors" on public.vendors for all using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "members read bookings" on public.bookings for select using (public.is_wedding_member(wedding_id));
create policy "editors manage bookings" on public.bookings for all using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "members read payments" on public.payments for select using (public.is_wedding_member(wedding_id));
create policy "editors manage payments" on public.payments for all using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "members read expenses" on public.expenses for select using (public.is_wedding_member(wedding_id));
create policy "editors manage expenses" on public.expenses for all using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "members read attachments" on public.attachments for select using (public.is_wedding_member(wedding_id));
create policy "editors manage attachments" on public.attachments for all using (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

create policy "admins manage invitations" on public.invitations for all using (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[])) with check (public.has_wedding_role(wedding_id, array['owner','admin']::public.wedding_role[]));
create policy "members read audit logs" on public.audit_logs for select using (public.is_wedding_member(wedding_id));
create policy "editors insert audit logs" on public.audit_logs for insert with check (public.has_wedding_role(wedding_id, array['owner','admin','member']::public.wedding_role[]));

grant execute on function public.is_wedding_member(uuid) to authenticated;
grant execute on function public.has_wedding_role(uuid, public.wedding_role[]) to authenticated;
