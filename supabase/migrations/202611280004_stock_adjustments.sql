begin;
create table public.stock_adjustments (
 id uuid primary key,
 actor uuid not null references auth.users(id),
 product_id uuid not null references public.products(id),
 location_code text not null references public.shop_locations(code),
 delta integer not null check(delta<>0),
 reason text not null check(length(trim(reason)) between 3 and 200),
 on_hand_after integer not null check(on_hand_after>=0),
 recorded_at timestamptz not null default now()
);
alter table public.stock_adjustments enable row level security;
revoke all on public.stock_adjustments from public,anon,authenticated;
grant select on public.stock_adjustments to authenticated;
create policy "Owners audit adjustments" on public.stock_adjustments for select to authenticated using
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'));
create function private.adjust_stock(ticket uuid, item_sku text, change_by integer, explanation text) returns uuid language plpgsql security definer set search_path='' as $$
declare
 actor_id uuid:=auth.uid();
 item_id uuid;
 resulting_balance integer;
begin
 if not exists(select 1 from public.staff_memberships where user_id=actor_id and role='owner') then raise exception 'Owner required'; end if;
 if ticket is null or change_by is null or change_by=0 or change_by not between -100000 and 100000 or explanation is null or length(trim(explanation)) not between 3 and 200 then raise exception 'Invalid adjustment'; end if;
 perform pg_advisory_xact_lock(hashtextextended(ticket::text,0));
 if exists(select 1 from public.stock_adjustments where id=ticket) then return ticket; end if;
 select id into strict item_id from public.products where sku=item_sku;
 insert into public.inventory(product_id,location_code,on_hand,reserved) values(item_id,'MAIN',0,0) on conflict do nothing;
 update public.inventory set on_hand=on_hand+change_by where product_id=item_id and location_code='MAIN' and on_hand+change_by>=reserved returning on_hand into resulting_balance;
 if not found then raise exception 'Adjustment would consume reserved stock'; end if;
 insert into public.stock_adjustments(id,actor,product_id,location_code,delta,reason,on_hand_after)
 values(ticket,actor_id,item_id,'MAIN',change_by,trim(explanation),resulting_balance);
 return ticket;
end $$;
create function public.adjust_stock(ticket uuid,item_sku text,change_by integer,explanation text) returns uuid language sql security invoker set search_path='' as $$select private.adjust_stock(ticket,item_sku,change_by,explanation)$$;
revoke all on function private.adjust_stock(uuid,text,integer,text),public.adjust_stock(uuid,text,integer,text) from public,anon;
grant execute on function private.adjust_stock(uuid,text,integer,text),public.adjust_stock(uuid,text,integer,text) to authenticated;
commit;
