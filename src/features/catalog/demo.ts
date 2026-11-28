import type { Product } from "./catalog";

export const demoProducts: (Product & { photo: string })[] = [
  {"sku":"AV-BRK-001","name":"Ceramic Front Brake Pads","brand":"Demo","category":"Brakes","condition":"New","price_pesewas":28500,"photo":"brake-pads"},
  {"sku":"AV-FLT-002","name":"Engine Oil Filter","brand":"Demo","category":"Filters","condition":"New","price_pesewas":6500,"photo":"oil-filter"},
  {"sku":"AV-ELC-003","name":"12V Starter Battery","brand":"Demo","category":"Electrical","condition":"New","price_pesewas":88000,"photo":"battery"},
  {"sku":"AV-SUS-004","name":"Front Stabilizer Link","brand":"Demo","category":"Suspension","condition":"New","price_pesewas":16500,"photo":"stabilizer-link"},
  {"sku":"AV-ENG-005","name":"Accessory Drive Belt","brand":"Demo","category":"Engine","condition":"New","price_pesewas":12000,"photo":"drive-belt","part_number":"DEMO-6PK2260"},
  {"sku":"AV-WHL-006","name":"Alloy Wheel and Tyre Assembly","brand":"Demo","category":"Tyres & Wheels","condition":"New","price_pesewas":145000,"photo":"wheel"},
  {"sku":"AV-LGT-007","name":"Headlight Assembly","brand":"Demo","category":"Lighting","condition":"New","price_pesewas":64000,"photo":"headlight"},
  {"sku":"AV-CLG-008","name":"Engine Cooling Radiator","brand":"Demo","category":"Cooling","condition":"New","price_pesewas":75000,"photo":"radiator"},
  {"sku":"AV-ELC-009","name":"Engine Alternator","brand":"Demo","category":"Electrical","condition":"New","price_pesewas":98000,"photo":"alternator"},
  {"sku":"AV-STR-010","name":"Outer Steering Tie Rod End","brand":"Demo","category":"Steering","condition":"New","price_pesewas":18500,"photo":"tie-rod"},
  {"sku":"AV-TRN-011","name":"Manual Clutch Disc","brand":"Demo","category":"Transmission","condition":"New","price_pesewas":51000,"photo":"clutch-disc"},
  {"sku":"AV-FUL-012","name":"In-Tank Fuel Pump Module","brand":"Demo","category":"Fuel System","condition":"New","price_pesewas":49500,"photo":"fuel-pump"},
  {"sku":"AV-EXH-013","name":"Rear Exhaust Muffler","brand":"Demo","category":"Exhaust","condition":"New","price_pesewas":53500,"photo":"muffler"},
  {"sku":"AV-BDY-014","name":"Exterior Side Mirror Assembly","brand":"Demo","category":"Body & Exterior","condition":"New","price_pesewas":35000,"photo":"side-mirror"},
  {"sku":"AV-INT-015","name":"Rubber Floor Mat Set","brand":"Demo","category":"Interior","condition":"New","price_pesewas":19000,"photo":"floor-mats"},
  {"sku":"AV-WPR-016","name":"Front Wiper Blade Set","brand":"Demo","category":"Wipers & Washers","condition":"New","price_pesewas":13500,"photo":"wiper-blades"},
  {"sku":"AV-OIL-017","name":"Engine Oil Jug","brand":"Demo","category":"Oils & Fluids","condition":"New","price_pesewas":24500,"photo":"motor-oil"},
  {"sku":"AV-TLS-018","name":"Hydraulic Trolley Jack","brand":"Demo","category":"Tools & Accessories","condition":"New","price_pesewas":89000,"photo":"trolley-jack"},
  {"sku":"AV-ENG-019","name":"Spark Plug","brand":"Demo","category":"Engine","condition":"New","price_pesewas":8500,"photo":"spark-plug"},
  {"sku":"AV-BRK-020","name":"Vented Brake Disc","brand":"Demo","category":"Brakes","condition":"New","price_pesewas":39000,"photo":"brake-disc"},
  {"sku":"AV-SUS-021","name":"Shock Absorber","brand":"Demo","category":"Suspension","condition":"New","price_pesewas":48000,"photo":"shock-absorber"},
  {"sku":"AV-FLT-022","name":"Engine Air Filter","brand":"Demo","category":"Filters","condition":"New","price_pesewas":9500,"photo":"air-filter"},
  {"sku":"AV-ENG-023","name":"Toothed Timing Belt","brand":"Demo","category":"Engine","condition":"New","price_pesewas":28000,"photo":"timing-belt"},
  {"sku":"AV-WHL-024","name":"Wheel Hub Bearing Assembly","brand":"Demo","category":"Tyres & Wheels","condition":"New","price_pesewas":56500,"photo":"wheel-hub"},
  {"sku":"AV-CLG-025","name":"Engine Coolant Thermostat","brand":"Demo","category":"Cooling","condition":"New","price_pesewas":17500,"photo":"thermostat"},
  {"sku":"AV-ELC-026","name":"Ignition Coil Pack","brand":"Demo","category":"Electrical","condition":"New","price_pesewas":29500,"photo":"ignition-coil"},
  {"sku":"AV-BRK-027","name":"ABS Wheel Speed Sensor","brand":"Demo","category":"Brakes","condition":"New","price_pesewas":21500,"photo":"abs-sensor"},
  {"sku":"AV-ENG-028","name":"Piston and Connecting Rod","brand":"Demo","category":"Engine","condition":"New","price_pesewas":41000,"photo":"piston"},
  {"sku":"AV-SUS-029","name":"Suspension Ball Joint","brand":"Demo","category":"Suspension","condition":"New","price_pesewas":18500,"photo":"ball-joint"},
  {"sku":"AV-WPR-030","name":"Windscreen Washer Pump","brand":"Demo","category":"Wipers & Washers","condition":"New","price_pesewas":14000,"photo":"washer-pump"},
];

export function demoPhoto(sku: string) {
  const part = demoProducts.find((product) => product.sku === sku);
  return part ? `/demo-parts/${part.photo}.webp` : null;
}
