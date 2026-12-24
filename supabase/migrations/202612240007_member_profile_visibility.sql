-- Allow wedding collaborators to see only profiles of fellow members.
create policy "wedding members read fellow profiles"
on public.profiles for select
using (
  id = auth.uid()
  or exists (
    select 1
    from public.wedding_members current_member
    join public.wedding_members profile_member
      on profile_member.wedding_id = current_member.wedding_id
    where current_member.user_id = auth.uid()
      and profile_member.user_id = profiles.id
  )
);
