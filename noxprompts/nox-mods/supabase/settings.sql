create table if not exists site_settings (setting_key text primary key, setting_value text not null);
alter table site_settings enable row level security;
drop policy if exists settings_admin on site_settings;
create policy settings_admin on site_settings for all using (is_admin()) with check (is_admin());
