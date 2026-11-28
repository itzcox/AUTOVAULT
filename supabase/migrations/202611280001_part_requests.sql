begin;
create table public.part_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  customer_name text not null check (length(trim(customer_name)) between 1 and 100),
  phone text not null check (phone ~ '^[+]?[0-9]{7,15}$'),
  make text not null check (length(trim(make)) between 1 and 80),
  model text not null check (length(trim(model)) between 1 and 100),
  model_year integer not null check (model_year between 1886 and 2200),
  part text not null check (length(trim(part)) between 1 and 160),
  part_number text not null default '' check (length(part_number) <= 80),
  description text not null default '' check (length(description) <= 1500),
  photo text check (length(photo) <= 700000 and photo ~ '^/9j/[A-Za-z0-9+/=]+$'),
  status text not null default 'Pending' check (status in ('Pending','Under review','Available','Quoted','Completed','Closed'))
);
create index part_requests_customer_date on public.part_requests(customer_id, created_at desc);
alter table public.part_requests enable row level security;
revoke all on public.part_requests from public, anon, authenticated;
grant select, insert (id, customer_name,phone,make,model,model_year,part,part_number,description,photo), update(status) on public.part_requests to authenticated;
create policy "Submit a personal request" on public.part_requests for insert to authenticated with check (customer_id = (select auth.uid()));
create policy "Read personal requests" on public.part_requests for select to authenticated using (customer_id = (select auth.uid()));
create policy "Staff manage requests" on public.part_requests for all to authenticated using (
  exists (select 1 from public.staff_memberships where user_id = (select auth.uid()) and role in ('owner','staff'))
) with check (
  exists (select 1 from public.staff_memberships where user_id = (select auth.uid()) and role in ('owner','staff'))
);
commit;
