insert into storage.buckets (id, name, public)
values ('wedding-documents', 'wedding-documents', false)
on conflict (id) do update set public = false;

create policy "wedding members read wedding files"
on storage.objects for select to authenticated
using (
  bucket_id = 'wedding-documents'
  and public.is_wedding_member((storage.foldername(name))[1]::uuid)
);

create policy "wedding editors upload files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'wedding-documents'
  and public.has_wedding_role((storage.foldername(name))[1]::uuid, array['owner','admin','member']::public.wedding_role[])
);

create policy "wedding editors update files"
on storage.objects for update to authenticated
using (
  bucket_id = 'wedding-documents'
  and public.has_wedding_role((storage.foldername(name))[1]::uuid, array['owner','admin','member']::public.wedding_role[])
)
with check (
  bucket_id = 'wedding-documents'
  and public.has_wedding_role((storage.foldername(name))[1]::uuid, array['owner','admin','member']::public.wedding_role[])
);

create policy "wedding admins delete files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'wedding-documents'
  and public.has_wedding_role((storage.foldername(name))[1]::uuid, array['owner','admin']::public.wedding_role[])
);
