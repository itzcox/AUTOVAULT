begin;
create table public.product_photos (
 sku text primary key references public.products(sku) on delete cascade,
 jpeg text not null check(length(jpeg) between 4 and 700000 and jpeg ~ '^/9j/[A-Za-z0-9+/=]+$')
);
alter table public.product_photos enable row level security;
revoke all on public.product_photos from public,anon,authenticated;
grant select on public.product_photos to anon,authenticated;
grant insert,update,delete on public.product_photos to authenticated;
create policy "Published product photos" on public.product_photos for select to anon,authenticated using
(exists(select 1 from public.products p where p.sku=product_photos.sku and p.active));
create policy "Owner edits photos" on public.product_photos for all to authenticated using
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner')) with check
(exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'));
create or replace view public.storefront_catalogue with (security_barrier=true) as
 select p.sku,p.name,p.brand,p.category,p.condition,p.price_pesewas,p.part_number,
 coalesce(i.on_hand>i.reserved,false) as available,
 exists(select 1 from public.product_photos photo where photo.sku=p.sku) as has_photo
 from public.products p left join public.inventory i on i.product_id=p.id and i.location_code='MAIN' where p.active;
commit;
