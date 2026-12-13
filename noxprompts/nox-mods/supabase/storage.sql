insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images','images',true,3145728,'{image/png,image/jpeg,image/webp}') on conflict (id) do nothing;
drop policy if exists img_admin on storage.objects;
create policy img_admin on storage.objects for insert to authenticated with check (bucket_id = 'images' and public.is_admin());
