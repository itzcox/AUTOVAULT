begin;
create table public.vehicle_fitments (
 id uuid primary key default gen_random_uuid(),
 sku text not null references public.products(sku) on delete cascade,
 make text not null check(length(trim(make)) between 1 and 80),
 model text not null check(length(trim(model)) between 1 and 100),
 year_from smallint not null check(year_from between 1886 and 2200),
 year_to smallint not null check(year_to between year_from and 2200),
 variant text not null check(length(trim(variant)) between 1 and 160),
 source_reference text not null check(length(trim(source_reference)) between 1 and 200),
 unique(sku,make,model,year_from,year_to,variant)
);
create index fitment_vehicle_idx on public.vehicle_fitments(lower(make),lower(model),year_from,year_to);
alter table public.vehicle_fitments enable row level security;
revoke all on public.vehicle_fitments from public, anon, authenticated;
grant select on public.vehicle_fitments to anon,authenticated;
grant insert,delete on public.vehicle_fitments to authenticated;
create policy "Vehicle coverage for listed parts" on public.vehicle_fitments for select to anon,authenticated using
(exists(select 1 from public.products p where p.sku=vehicle_fitments.sku and p.active));
create policy "Owner maintains vehicle coverage" on public.vehicle_fitments for all to authenticated using
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner')) with check
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'));
commit;
