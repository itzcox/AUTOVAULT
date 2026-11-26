-- Fictional local development data. No actual shop stock or prices.
insert into public.products (sku, name, brand, category, condition, price_pesewas, active) values
  ('AV-BRK-001', 'Ceramic Front Brake Pads', 'Demo', 'Brakes', 'New', 28500, true),
  ('AV-FLT-002', 'Engine Oil Filter', 'Demo', 'Filters', 'New', 6500, true),
  ('AV-ELC-003', '12V Starter Battery', 'Demo', 'Electrical', 'New', 88000, true),
  ('AV-SUS-004', 'Front Stabilizer Link', 'Demo', 'Suspension', 'New', 16500, true),
  ('AV-ENG-005', 'Accessory Drive Belt', 'Demo', 'Engine', 'New', 12000, true),
  ('AV-BRK-006', 'Rear Brake Disc', 'Demo', 'Brakes', 'New', 21000, false)
on conflict (sku) do nothing;

update public.products set part_number = 'DEMO-6PK2260'
where sku = 'AV-ENG-005' and part_number is null;

insert into public.inventory (product_id, location_code, on_hand, reserved)
select id, 'MAIN', 12, 2 from public.products where sku in
  ('AV-BRK-001', 'AV-FLT-002', 'AV-ELC-003', 'AV-SUS-004', 'AV-ENG-005', 'AV-BRK-006')
on conflict (product_id, location_code) do nothing;
