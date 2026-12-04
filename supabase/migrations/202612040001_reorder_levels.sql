begin;
alter table public.inventory add column reorder_level integer check (reorder_level between 0 and 100000);
grant update(reorder_level) on public.inventory to authenticated;
create policy "Owner sets reorder levels" on public.inventory for update to authenticated
using (exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'))
with check (exists(select 1 from public.staff_memberships where user_id=(select auth.uid()) and role='owner'));
commit;
