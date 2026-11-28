begin;
create index counter_sales_date on public.counter_sales(created_at);
create index collected_pickups_date on public.pickup_orders(collected_at) where status='collected';
create function public.daily_shop_sales(shop_day date) returns table(channel text,sales bigint,total_pesewas numeric)
language sql stable security invoker set search_path='' as $$
 with bounds as (
  select shop_day::timestamp at time zone 'Africa/Accra' as first_ts,(shop_day+1)::timestamp at time zone 'Africa/Accra' as next_ts
 ), owner_access as (
  select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'
 )
 select 'Counter cash'::text,count(s.id),coalesce(sum(s.total_pesewas),0) from bounds left join public.counter_sales s on s.created_at>=first_ts and s.created_at<next_ts having exists(select 1 from owner_access)
 union all
 select 'Paid at pickup'::text,count(p.id),coalesce(sum(p.total_pesewas),0) from bounds left join public.pickup_orders p on p.status='collected' and p.collected_at>=first_ts and p.collected_at<next_ts having exists(select 1 from owner_access)
$$;
revoke all on function public.daily_shop_sales(date) from public,anon;
grant execute on function public.daily_shop_sales(date) to authenticated;
commit;
