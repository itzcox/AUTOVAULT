begin;

alter table public.products
  add column part_number text check (part_number is null or length(trim(part_number)) between 1 and 80);

create table public.shop_locations (
  code text primary key check (code ~ '^[A-Z][A-Z0-9-]{0,31}$'),
  name text not null check (length(trim(name)) between 1 and 100)
);

insert into public.shop_locations (code, name) values ('MAIN', 'Main shop');

alter table public.inventory
  add column location_code text default 'MAIN' not null references public.shop_locations(code),
  add column shelf_reference text check (shelf_reference is null or length(trim(shelf_reference)) between 1 and 80);
alter table public.inventory
  alter column location_code drop default,
  drop constraint inventory_pkey,
  add primary key (product_id, location_code);
create index inventory_location_idx on public.inventory (location_code);

alter table public.shop_locations enable row level security;
revoke all on table public.shop_locations from public, anon, authenticated;
grant select on public.shop_locations to authenticated;

create policy "Staff read shop locations" on public.shop_locations
  for select to authenticated using (exists (
    select 1 from public.staff_memberships
    where user_id = (select auth.uid()) and role in ('owner', 'staff')
  ));

grant insert (sku, name, brand, category, condition, price_pesewas, part_number, active),
      update (name, brand, category, condition, price_pesewas, part_number, active)
on public.products to authenticated;

create policy "Owners create products" on public.products
  for insert to authenticated with check (exists (
    select 1 from public.staff_memberships where user_id = (select auth.uid()) and role = 'owner'
  ));

create policy "Owners update products" on public.products
  for update to authenticated using (exists (
    select 1 from public.staff_memberships where user_id = (select auth.uid()) and role = 'owner'
  )) with check (exists (
    select 1 from public.staff_memberships where user_id = (select auth.uid()) and role = 'owner'
  ));

commit;
