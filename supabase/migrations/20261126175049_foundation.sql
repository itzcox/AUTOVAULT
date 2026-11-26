begin;

create table public.staff_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff', 'rider'))
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique check (length(trim(sku)) between 1 and 64),
  name text not null check (length(trim(name)) between 1 and 160),
  brand text not null check (length(trim(brand)) between 1 and 80),
  category text not null check (category in ('Brakes', 'Filters', 'Electrical', 'Suspension', 'Engine')),
  condition text not null check (condition in ('New', 'Used')),
  price_pesewas integer not null check (price_pesewas >= 0),
  active boolean not null default false
);

-- One stock balance per SKU for the single shop, shared by future sales channels.
create table public.inventory (
  product_id uuid primary key references public.products(id) on delete restrict,
  on_hand integer not null default 0 check (on_hand >= 0),
  reserved integer not null default 0 check (reserved between 0 and on_hand)
);

alter table public.staff_memberships enable row level security;
alter table public.products enable row level security;
alter table public.inventory enable row level security;

revoke all on table public.staff_memberships, public.products, public.inventory from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.staff_memberships, public.inventory to authenticated;

create policy "Read own membership" on public.staff_memberships
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Browse published products" on public.products
  for select to anon, authenticated using (active);

create policy "Staff read all products" on public.products
  for select to authenticated using (exists (
    select 1 from public.staff_memberships
    where user_id = (select auth.uid()) and role in ('owner', 'staff')
  ));

create policy "Staff read shared inventory" on public.inventory
  for select to authenticated using (exists (
    select 1 from public.staff_memberships
    where user_id = (select auth.uid()) and role in ('owner', 'staff')
  ));

commit;
