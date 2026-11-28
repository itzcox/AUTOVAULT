import { z } from "zod";

export const categories = ["Brakes","Filters","Electrical","Suspension","Engine","Tyres & Wheels","Lighting","Cooling","Steering","Transmission","Fuel System","Exhaust","Body & Exterior","Interior","Wipers & Washers","Oils & Fluids","Tools & Accessories"] as const;
export const categorySchema = z.enum(categories);
export const priceBands = { "under-200": "Under GH₵200", "200-to-500": "GH₵200 to under GH₵500", "500-plus": "GH₵500 and above" } as const;
export const conditions = ["New", "Used"] as const;
export const productSchema = z.object({
  sku: z.string(),
  available: z.boolean().optional(),
  has_photo: z.boolean().optional(),
  name: z.string(),
  brand: z.string(),
  category: categorySchema,
  condition: z.enum(conditions),
  part_number: z.string().nullable().optional(),
  price_pesewas: z.number().int().nonnegative(),
});
export type Product = z.infer<typeof productSchema>;

export function catalogFilters(query: string | string[] | undefined, category: string | string[] | undefined, options: Record<string, unknown> = {}) {
  return {
    query: typeof query === "string" ? query.trim().slice(0, 80).toLowerCase() : "",
    category: categorySchema.safeParse(category).data,
    ...(options.condition === "New" || options.condition === "Used" ? { condition: options.condition } : {}),
    ...(typeof options.brand === "string" && options.brand.length <= 80 && options.brand ? { brand: options.brand } : {}),
    ...(typeof options.price === "string" && Object.hasOwn(priceBands, options.price) ? { price: options.price as keyof typeof priceBands } : {}),
    ...(options.sort === "price-low" || options.sort === "price-high" ? { sort: options.sort } : {}),
  };
}

function matchesPrice(price: number, band: keyof typeof priceBands | undefined) {
  if (band === "under-200") return price < 20000;
  if (band === "200-to-500") return price >= 20000 && price < 50000;
  if (band === "500-plus") return price >= 50000;
  return true;
}

export function filterProducts(products: Product[], filters: ReturnType<typeof catalogFilters>) {
  const matches = products.filter((product) =>
    (!filters.category || product.category === filters.category) &&
    (!filters.condition || product.condition === filters.condition) &&
    (!filters.brand || product.brand === filters.brand) &&
    matchesPrice(product.price_pesewas, filters.price) &&
    [product.name, product.brand, product.category, product.sku, product.part_number ?? ""].some((value) => value.toLowerCase().includes(filters.query)),
  );
  if (filters.sort === "price-low") return matches.sort((a, b) => a.price_pesewas - b.price_pesewas);
  if (filters.sort === "price-high") return matches.sort((a, b) => b.price_pesewas - a.price_pesewas);
  return matches;
}

export function formatPrice(pesewas: number) {
  return `GH₵${new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pesewas / 100)}`;
}
