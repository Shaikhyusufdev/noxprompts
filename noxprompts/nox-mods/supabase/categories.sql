create table if not exists categories (name text primary key, created_at timestamptz not null default now());
alter table categories enable row level security;
create policy cat_read on categories for select using (true);
create policy cat_admin on categories for all using (is_admin()) with check (is_admin());
insert into categories (name) values ('Social'),('Entertainment'),('Productivity'),('Photography'),('Tools'),('VPN & Security'),('Gaming') on conflict do nothing;
