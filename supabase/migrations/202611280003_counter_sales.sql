begin;
create table public.counter_sales (
 id uuid primary key,
 cashier uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 lines jsonb not null,
 total_pesewas bigint not null check(total_pesewas>=0),
 cash_pesewas bigint not null check(cash_pesewas>=total_pesewas)
);
alter table public.counter_sales enable row level security;
revoke all on public.counter_sales from public,anon,authenticated;
grant select on public.counter_sales to authenticated;
create policy "Cashier or owner reads sale" on public.counter_sales for select to authenticated using
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and (role='owner' or (role='staff' and cashier=user_id))));

create function private.counter_sale(ticket uuid, basket jsonb, cash bigint) returns uuid language plpgsql security definer set search_path='' as $$
declare
 staff_id uuid:=auth.uid();
 row_item record;
 product public.products%rowtype;
 receipt jsonb:='[]';
 total bigint:=0;
 existing_cashier uuid;
begin
 if not exists(select 1 from public.staff_memberships where user_id=staff_id and role in ('owner','staff')) then raise exception 'Staff required'; end if;
 if ticket is null or cash is null or cash not between 0 and 99999999999 or jsonb_typeof(basket) is distinct from 'array' or jsonb_array_length(basket) not between 1 and 50 then raise exception 'Invalid sale'; end if;
 perform pg_advisory_xact_lock(hashtextextended(ticket::text,0));
 select cashier into existing_cashier from public.counter_sales where id=ticket;
 if found then
   if existing_cashier<>staff_id then raise exception 'Invalid ticket'; end if;
   return ticket;
 end if;
 if (select count(distinct line->>'sku') from jsonb_array_elements(basket) line) <> jsonb_array_length(basket) then raise exception 'Invalid lines'; end if;
 for row_item in select * from jsonb_to_recordset(basket) as x(sku text,quantity integer,unit_pesewas integer) order by sku loop
   select * into strict product from public.products where sku=row_item.sku and active for share;
   if row_item.quantity is null or row_item.quantity not between 1 and 999 or row_item.unit_pesewas is distinct from product.price_pesewas then raise exception 'Check quantity and price'; end if;
   update public.inventory set on_hand=on_hand-row_item.quantity where product_id=product.id and location_code='MAIN' and on_hand-reserved>=row_item.quantity;
   if not found then raise exception 'Insufficient available stock'; end if;
   total:=total+product.price_pesewas::bigint*row_item.quantity;
   receipt:=receipt||jsonb_build_array(jsonb_build_object('sku',product.sku,'name',product.name,'quantity',row_item.quantity,'unit_pesewas',product.price_pesewas));
 end loop;
 if cash<total then raise exception 'Cash does not cover sale'; end if;
 insert into public.counter_sales(id,cashier,lines,total_pesewas,cash_pesewas) values(ticket,staff_id,receipt,total,cash);
 return ticket;
end $$;
create function public.counter_sale(ticket uuid,basket jsonb,cash bigint) returns uuid language sql security invoker set search_path='' as $$select private.counter_sale(ticket,basket,cash)$$;
revoke all on function private.counter_sale(uuid,jsonb,bigint), public.counter_sale(uuid,jsonb,bigint) from public,anon;
grant execute on function private.counter_sale(uuid,jsonb,bigint), public.counter_sale(uuid,jsonb,bigint) to authenticated;
commit;
