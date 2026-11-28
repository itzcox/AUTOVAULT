begin;
-- This public projection intentionally exposes just a stock flag for published items.
-- Internal counts, shelves, drafts and held quantities stay in the restricted tables.
create view public.storefront_catalogue with (security_barrier=true) as
 select p.sku,p.name,p.brand,p.category,p.condition,p.price_pesewas,p.part_number,
 coalesce(i.on_hand>i.reserved,false) as available
 from public.products p left join public.inventory i on i.product_id=p.id and i.location_code='MAIN'
 where p.active;
revoke all on public.storefront_catalogue from public,anon,authenticated;
grant select on public.storefront_catalogue to anon,authenticated;
commit;
