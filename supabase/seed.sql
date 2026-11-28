-- Fictional local fixtures. Never load these records into production.
insert into public.products (sku, name, brand, category, condition, price_pesewas, part_number, active) values
  ('AV-BRK-001', 'Ceramic Front Brake Pads', 'Demo', 'Brakes', 'New', 28500, null, true),
  ('AV-FLT-002', 'Engine Oil Filter', 'Demo', 'Filters', 'New', 6500, null, true),
  ('AV-ELC-003', '12V Starter Battery', 'Demo', 'Electrical', 'New', 88000, null, true),
  ('AV-SUS-004', 'Front Stabilizer Link', 'Demo', 'Suspension', 'New', 16500, null, true),
  ('AV-ENG-005', 'Accessory Drive Belt', 'Demo', 'Engine', 'New', 12000, 'DEMO-6PK2260', true),
  ('AV-WHL-006', 'Alloy Wheel and Tyre Assembly', 'Demo', 'Tyres & Wheels', 'New', 145000, null, true),
  ('AV-LGT-007', 'Headlight Assembly', 'Demo', 'Lighting', 'New', 64000, null, true),
  ('AV-CLG-008', 'Engine Cooling Radiator', 'Demo', 'Cooling', 'New', 75000, null, true),
  ('AV-ELC-009', 'Engine Alternator', 'Demo', 'Electrical', 'New', 98000, null, true),
  ('AV-STR-010', 'Outer Steering Tie Rod End', 'Demo', 'Steering', 'New', 18500, null, true),
  ('AV-TRN-011', 'Manual Clutch Disc', 'Demo', 'Transmission', 'New', 51000, null, true),
  ('AV-FUL-012', 'In-Tank Fuel Pump Module', 'Demo', 'Fuel System', 'New', 49500, null, true),
  ('AV-EXH-013', 'Rear Exhaust Muffler', 'Demo', 'Exhaust', 'New', 53500, null, true),
  ('AV-BDY-014', 'Exterior Side Mirror Assembly', 'Demo', 'Body & Exterior', 'New', 35000, null, true),
  ('AV-INT-015', 'Rubber Floor Mat Set', 'Demo', 'Interior', 'New', 19000, null, true),
  ('AV-WPR-016', 'Front Wiper Blade Set', 'Demo', 'Wipers & Washers', 'New', 13500, null, true),
  ('AV-OIL-017', 'Engine Oil Jug', 'Demo', 'Oils & Fluids', 'New', 24500, null, true),
  ('AV-TLS-018', 'Hydraulic Trolley Jack', 'Demo', 'Tools & Accessories', 'New', 89000, null, true),
  ('AV-ENG-019', 'Spark Plug', 'Demo', 'Engine', 'New', 8500, null, true),
  ('AV-BRK-020', 'Vented Brake Disc', 'Demo', 'Brakes', 'New', 39000, null, true),
  ('AV-SUS-021', 'Shock Absorber', 'Demo', 'Suspension', 'New', 48000, null, true),
  ('AV-FLT-022', 'Engine Air Filter', 'Demo', 'Filters', 'New', 9500, null, true),
  ('AV-ENG-023', 'Toothed Timing Belt', 'Demo', 'Engine', 'New', 28000, null, true),
  ('AV-WHL-024', 'Wheel Hub Bearing Assembly', 'Demo', 'Tyres & Wheels', 'New', 56500, null, true),
  ('AV-CLG-025', 'Engine Coolant Thermostat', 'Demo', 'Cooling', 'New', 17500, null, true),
  ('AV-ELC-026', 'Ignition Coil Pack', 'Demo', 'Electrical', 'New', 29500, null, true),
  ('AV-BRK-027', 'ABS Wheel Speed Sensor', 'Demo', 'Brakes', 'New', 21500, null, true),
  ('AV-ENG-028', 'Piston and Connecting Rod', 'Demo', 'Engine', 'New', 41000, null, true),
  ('AV-SUS-029', 'Suspension Ball Joint', 'Demo', 'Suspension', 'New', 18500, null, true),
  ('AV-WPR-030', 'Windscreen Washer Pump', 'Demo', 'Wipers & Washers', 'New', 14000, null, true),
  ('AV-BRK-006', 'Rear Brake Disc', 'Demo', 'Brakes', 'New', 21000, null, false)
on conflict (sku) do nothing;

insert into public.inventory (product_id, location_code, on_hand, reserved)
select id, 'MAIN', 12, 2 from public.products where sku in (
  'AV-BRK-001', 'AV-FLT-002', 'AV-ELC-003', 'AV-SUS-004', 'AV-ENG-005', 'AV-WHL-006', 'AV-LGT-007', 'AV-CLG-008', 'AV-ELC-009', 'AV-STR-010', 'AV-TRN-011', 'AV-FUL-012', 'AV-EXH-013', 'AV-BDY-014', 'AV-INT-015', 'AV-WPR-016', 'AV-OIL-017', 'AV-TLS-018', 'AV-ENG-019', 'AV-BRK-020', 'AV-SUS-021', 'AV-FLT-022', 'AV-ENG-023', 'AV-WHL-024', 'AV-CLG-025', 'AV-ELC-026', 'AV-BRK-027', 'AV-ENG-028', 'AV-SUS-029', 'AV-WPR-030', 'AV-BRK-006'
)
on conflict (product_id, location_code) do nothing;
