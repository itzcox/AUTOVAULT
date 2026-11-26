import { z } from "zod";

export const categories = ["Brakes", "Filters", "Electrical", "Suspension", "Engine"] as const;
export const categorySchema = z.enum(categories);
export const conditions = ["New", "Used"] as const;
export const productSchema = z.object({
  sku: z.string(),
  name: z.string(),
  brand: z.string(),
  category: categorySchema,
  condition: z.enum(conditions),
  part_number: z.string().nullable().optional(),
  price_pesewas: z.number().int().nonnegative(),
});
export type Product = z.infer<typeof productSchema>;

export const demoProducts: Product[] = [
  { sku: "AV-BRK-001", name: "Ceramic Front Brake Pads", brand: "Demo", category: "Brakes", condition: "New", price_pesewas: 28500 },
  { sku: "AV-FLT-002", name: "Engine Oil Filter", brand: "Demo", category: "Filters", condition: "New", price_pesewas: 6500 },
  { sku: "AV-ELC-003", name: "12V Starter Battery", brand: "Demo", category: "Electrical", condition: "New", price_pesewas: 88000 },
  { sku: "AV-SUS-004", name: "Front Stabilizer Link", brand: "Demo", category: "Suspension", condition: "New", price_pesewas: 16500 },
  { sku: "AV-ENG-005", name: "Accessory Drive Belt", part_number: "DEMO-6PK2260", brand: "Demo", category: "Engine", condition: "New", price_pesewas: 12000 },
];

export function catalogFilters(query: string | string[] | undefined, category: string | string[] | undefined, options: Record<string, unknown> = {}) {
  return {
    query: typeof query === "string" ? query.trim().slice(0, 80).toLowerCase() : "",
    category: categorySchema.safeParse(category).data,
    ...(options.condition === "New" || options.condition === "Used" ? { condition: options.condition } : {}),
    ...(typeof options.brand === "string" && options.brand.length <= 80 && options.brand ? { brand: options.brand } : {}),
    ...(options.sort === "price-low" || options.sort === "price-high" ? { sort: options.sort } : {}),
  };
}

export function filterProducts(products: Product[], filters: ReturnType<typeof catalogFilters>) {
  const matches = products.filter((product) =>
    (!filters.category || product.category === filters.category) &&
    (!filters.condition || product.condition === filters.condition) &&
    (!filters.brand || product.brand === filters.brand) &&
    [product.name, product.brand, product.sku, product.part_number ?? ""].some((value) => value.toLowerCase().includes(filters.query)),
  );
  if (filters.sort === "price-low") return matches.sort((a, b) => a.price_pesewas - b.price_pesewas);
  if (filters.sort === "price-high") return matches.sort((a, b) => b.price_pesewas - a.price_pesewas);
  return matches;
}

export function formatPrice(pesewas: number) {
  return `GH₵${new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pesewas / 100)}`;
}
