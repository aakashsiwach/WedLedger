-- Backfill profiles for auth users who signed up before the profile trigger was installed.
-- This is safe to re-run and does not overwrite existing profile data.
insert into public.profiles (id, display_name)
select
  users.id,
  coalesce(users.raw_user_meta_data->>'display_name', '')
from auth.users as users
on conflict (id) do nothing;
