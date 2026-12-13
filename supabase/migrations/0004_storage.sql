-- ═════════════════════════════════════════════════════════════
-- Under25 DSCE — 0004 storage
-- One PUBLIC-READ bucket for gallery + team photos.
-- The bucket itself enforces file type + size limits (server-side validation).
-- Only admins can upload, replace or delete files.
-- ═════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public files are served through their public URL without needing a SELECT
-- policy, so we deliberately do NOT let anonymous users list the bucket.
create policy "gallery: admins read" on storage.objects
  for select to authenticated
  using (bucket_id = 'gallery' and public.is_admin());

create policy "gallery: admins upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery' and public.is_admin());

create policy "gallery: admins update" on storage.objects
  for update to authenticated
  using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());

create policy "gallery: admins delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery' and public.is_admin());
