begin;
create table public.delivery_rates (
 shop text primary key check(shop='MAIN'),
 origin text not null check(length(trim(origin)) between 3 and 240),
 base_pesewas integer not null check(base_pesewas between 0 and 1000000),
 per_km_pesewas integer not null check(per_km_pesewas between 1 and 1000000),
 minimum_pesewas integer not null check(minimum_pesewas between 0 and 1000000),
 max_metres integer not null check(max_metres between 1 and 1000000)
);
create table public.delivery_quotes (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null default auth.uid() references auth.users(id),
 destination text not null check(length(trim(destination)) between 3 and 300),
 cargo text not null check(length(trim(cargo)) between 1 and 500),
 created_at timestamptz not null default now(),
 origin text,
 road_metres integer,
 fee_pesewas integer,
 note text,
 status text not null default 'Requested' check(status in ('Requested','Quoted','Unavailable'))
);
create index delivery_quotes_customer on public.delivery_quotes(customer_id,created_at desc);
alter table public.delivery_rates enable row level security;
alter table public.delivery_quotes enable row level security;
revoke all on public.delivery_rates,public.delivery_quotes from public,anon,authenticated;
grant select,insert,update on public.delivery_rates to authenticated;
grant select,insert(destination,cargo) on public.delivery_quotes to authenticated;
create policy "Owners set shop delivery rates" on public.delivery_rates for all to authenticated using
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner')) with check
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'));
create policy "Staff read rates" on public.delivery_rates for select to authenticated using
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='staff'));
create policy "Request delivery quote" on public.delivery_quotes for insert to authenticated with check(customer_id=(select auth.uid()));
create policy "Read own or assigned shop quotes" on public.delivery_quotes for select to authenticated using
(customer_id=(select auth.uid()) or exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role in ('owner','staff')));
create function private.review_delivery(quote_id uuid,metres integer,decision text,details text) returns void language plpgsql security definer set search_path='' as $$
declare rates public.delivery_rates%rowtype;
begin
 if not exists(select 1 from public.staff_memberships where user_id=auth.uid() and role in ('owner','staff')) then raise exception 'Staff required'; end if;
 if decision is null or decision not in ('Quoted','Unavailable') or details is null or length(trim(details)) not between 1 and 300 then raise exception 'Review required'; end if;
 if decision='Quoted' then
   select * into strict rates from public.delivery_rates where shop='MAIN';
   if metres is null or metres not between 1 and rates.max_metres then raise exception 'Outside coverage'; end if;
   update public.delivery_quotes set status=decision,origin=rates.origin,road_metres=metres,note=trim(details),
   fee_pesewas=greatest(rates.minimum_pesewas,rates.base_pesewas+round(metres::numeric*rates.per_km_pesewas/1000)::integer)
   where id=quote_id and status='Requested';
 else
   update public.delivery_quotes set status=decision,note=trim(details) where id=quote_id and status='Requested';
 end if;
 if not found then raise exception 'Quote already reviewed or missing'; end if;
end $$;
create function public.review_delivery(quote_id uuid,metres integer,decision text,details text) returns void language sql security invoker set search_path='' as $$select private.review_delivery(quote_id,metres,decision,details)$$;
revoke all on function private.review_delivery(uuid,integer,text,text),public.review_delivery(uuid,integer,text,text) from public,anon;
grant execute on function private.review_delivery(uuid,integer,text,text),public.review_delivery(uuid,integer,text,text) to authenticated;
commit;
