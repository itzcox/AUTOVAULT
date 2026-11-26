begin;
create table public.pickup_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id),
  request_id uuid not null,
  items jsonb not null default '[]',
  total_pesewas bigint not null default 0 check (total_pesewas >= 0),
  status text not null default 'reserved' check (status in ('reserved','cancelled','collected')),
  collected_by uuid references auth.users(id),
  collected_at timestamptz,
  created_at timestamptz not null default now(),
  unique(customer_id, request_id)
);
alter table public.pickup_orders enable row level security;
revoke all on public.pickup_orders from public, anon, authenticated;
grant select on public.pickup_orders to authenticated;
create policy "Customers read own pickup orders" on public.pickup_orders for select to authenticated
using (customer_id = (select auth.uid()) or exists (
  select 1 from public.staff_memberships where user_id = (select auth.uid()) and role in ('owner','staff')
));
create schema if not exists private;
grant usage on schema private to authenticated;

create function private.reserve_pickup(request_id_arg uuid, lines jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  customer uuid := auth.uid();
  order_id uuid;
  item record;
  product public.products%rowtype;
  snapshot jsonb := '[]';
  total bigint := 0;
begin
  if customer is null or request_id_arg is null or lines is null or jsonb_typeof(lines) <> 'array'
    or jsonb_array_length(lines) not between 1 and 20 then raise exception 'Invalid order'; end if;
  insert into public.pickup_orders(customer_id,request_id) values(customer,request_id_arg)
    on conflict(customer_id,request_id) do nothing returning id into order_id;
  if order_id is null then
    select id into strict order_id from public.pickup_orders where customer_id=customer and request_id=request_id_arg;
    return order_id;
  end if;
  for item in select sku, sum(quantity) as qty, count(*) as entries, max(unit_pesewas) as quoted_price
    from jsonb_to_recordset(lines) as x(sku text,quantity integer,unit_pesewas integer) group by sku order by sku loop
    if item.qty is null or item.qty not between 1 and 25 or item.entries <> 1 then raise exception 'Invalid quantity'; end if;
    select * into strict product from public.products where sku=item.sku and active for share;
    if item.quoted_price is distinct from product.price_pesewas then raise exception 'Price changed'; end if;
    update public.inventory set reserved=reserved+item.qty
      where product_id=product.id and location_code='MAIN' and on_hand-reserved>=item.qty;
    if not found then raise exception 'Insufficient stock'; end if;
    total := total + product.price_pesewas::bigint * item.qty;
    snapshot := snapshot || jsonb_build_array(jsonb_build_object('product_id',product.id,'sku',product.sku,
      'name',product.name,'brand',product.brand,'part_number',product.part_number,'condition',product.condition,
      'quantity',item.qty,'unit_pesewas',product.price_pesewas));
  end loop;
  update public.pickup_orders set items=snapshot,total_pesewas=total where id=order_id;
  return order_id;
end $$;

create function private.cancel_pickup(order_id_arg uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  held public.pickup_orders%rowtype;
  item record;
begin
  select * into strict held from public.pickup_orders where id=order_id_arg and customer_id=auth.uid() for update;
  if held.status='cancelled' then return; end if;
  if held.status <> 'reserved' then raise exception 'Already collected'; end if;
  for item in select * from jsonb_to_recordset(held.items) as x(product_id uuid,sku text,quantity integer) order by sku loop
    update public.inventory set reserved=reserved-item.quantity where product_id=item.product_id and location_code='MAIN';
    if not found then raise exception 'Missing stock balance'; end if;
  end loop;
  update public.pickup_orders set status='cancelled' where id=held.id;
end $$;

create function public.reserve_pickup(request_id_arg uuid, lines jsonb) returns uuid
language sql security invoker set search_path='' as $$ select private.reserve_pickup(request_id_arg,lines) $$;
create function public.cancel_pickup(order_id_arg uuid) returns void
language sql security invoker set search_path='' as $$ select private.cancel_pickup(order_id_arg) $$;
revoke all on function private.reserve_pickup(uuid,jsonb),private.cancel_pickup(uuid),public.reserve_pickup(uuid,jsonb),public.cancel_pickup(uuid) from public,anon;
grant execute on function private.reserve_pickup(uuid,jsonb),private.cancel_pickup(uuid),public.reserve_pickup(uuid,jsonb),public.cancel_pickup(uuid) to authenticated;
create function private.collect_pickup(order_id_arg uuid) returns void
language plpgsql security definer set search_path='' as $$
declare
  held public.pickup_orders%rowtype;
  item record;
begin
  if not exists (select 1 from public.staff_memberships where user_id=auth.uid() and role in ('owner','staff'))
    then raise exception 'Staff access required'; end if;
  select * into strict held from public.pickup_orders where id=order_id_arg for update;
  if held.status='collected' then return; end if;
  if held.status <> 'reserved' then raise exception 'Order cancelled'; end if;
  for item in select * from jsonb_to_recordset(held.items) as x(product_id uuid,sku text,quantity integer) order by sku loop
    update public.inventory set reserved=reserved-item.quantity,on_hand=on_hand-item.quantity
      where product_id=item.product_id and location_code='MAIN';
    if not found then raise exception 'Missing stock balance'; end if;
  end loop;
  update public.pickup_orders set status='collected',collected_by=auth.uid(),collected_at=now() where id=held.id;
end $$;
create function public.collect_pickup(order_id_arg uuid) returns void language sql security invoker
set search_path='' as $$ select private.collect_pickup(order_id_arg) $$;
revoke all on function private.collect_pickup(uuid),public.collect_pickup(uuid) from public,anon;
grant execute on function private.collect_pickup(uuid),public.collect_pickup(uuid) to authenticated;
commit;
