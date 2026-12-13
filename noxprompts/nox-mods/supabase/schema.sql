create table admins (user_id uuid primary key references auth.users on delete cascade);
create table applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  icon_url text check (icon_url ~ '^https://'),
  short_description text not null,
  full_description text,
  category text not null default 'Tools',
  developer text not null,
  version text not null,
  file_size text,
  android_requirement text,
  download_url text not null check (download_url ~ '^https://'),
  screenshots text[] not null default '{}',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  downloads_count bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create function is_admin() returns boolean language sql security definer set search_path = public
as $$ select exists(select 1 from admins where user_id = auth.uid()) $$;
alter table admins enable row level security;
alter table applications enable row level security;
create policy public_read on applications for select using (is_published);
create policy admin_all on applications for all using (is_admin()) with check (is_admin());
create function record_download(app_slug text) returns void language sql security definer set search_path = public
as $$ update applications set downloads_count = downloads_count + 1 where slug = app_slug and is_published $$;
