-- Enforce upload size and MIME types at Storage, not only in the browser.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp']
where id = 'wedding-documents';
