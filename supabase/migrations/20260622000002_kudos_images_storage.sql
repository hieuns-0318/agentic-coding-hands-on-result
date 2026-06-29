-- ============================================================================
-- Storage bucket for kudos image attachments (idempotent)
-- Public-read bucket; authenticated users may upload ONLY into their own
-- folder ("<auth.uid()>/..."). Mirrors the create-kudo dialog: max 5 images,
-- jpg/png (type enforced client-side; storage allows the common image types).
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kudos-images',
  'kudos-images',
  true,
  10485760,                                   -- 10 MB per file
  array['image/jpeg', 'image/png']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public read of objects in this bucket.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'kudos_images_public_read'
  ) then
    execute 'create policy kudos_images_public_read on storage.objects
             for select to public using (bucket_id = ''kudos-images'')';
  end if;
end $$;

-- Authenticated users insert only into their own top-level folder.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'kudos_images_owner_insert'
  ) then
    execute 'create policy kudos_images_owner_insert on storage.objects
             for insert to authenticated
             with check (bucket_id = ''kudos-images''
                         and (storage.foldername(name))[1] = (select auth.uid())::text)';
  end if;
end $$;
