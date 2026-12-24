-- Accepting an invitation must not silently change an existing member's role.
-- A pre-existing owner/admin/member keeps their current privileges.
create or replace function public.accept_wedding_invitation(invite_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  invite public.invitations%rowtype;
  current_email text;
begin
  current_email := lower(coalesce(auth.jwt()->>'email',''));
  if auth.uid() is null or current_email = '' then
    raise exception 'Sign in with the invited email address to accept this invitation.';
  end if;

  select * into invite
  from public.invitations
  where token_hash = encode(digest(invite_token, 'sha256'), 'hex')
    and accepted_at is null
    and expires_at > now()
    and lower(email) = current_email
  for update;

  if not found then
    raise exception 'Invitation is invalid, expired, already accepted, or belongs to another email address.';
  end if;

  insert into public.wedding_members (wedding_id, user_id, role)
  values (invite.wedding_id, auth.uid(), invite.role)
  on conflict (wedding_id, user_id) do nothing;

  update public.invitations set accepted_at = now() where id = invite.id;
  return invite.wedding_id;
end;
$$;

revoke all on function public.accept_wedding_invitation(text) from public;
grant execute on function public.accept_wedding_invitation(text) to authenticated;
