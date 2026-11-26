begin;

alter table public.products drop constraint products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('Brakes', 'Filters', 'Electrical', 'Suspension', 'Engine', 'Tyres & Wheels', 'Lighting', 'Cooling', 'Steering', 'Transmission', 'Fuel System', 'Exhaust', 'Body & Exterior', 'Interior', 'Wipers & Washers', 'Oils & Fluids', 'Tools & Accessories'));

commit;
