import { z } from "zod";

export const categories = ["Brakes", "Filters", "Electrical", "Suspension", "Engine"] as const;
export const categorySchema = z.enum(categories);
export const productSchema = z.object({
  sku: z.string(),
  name: z.string(),
  brand: z.string(),
  category: categorySchema,
  condition: z.enum(["New", "Used"]),
  price_pesewas: z.number().int().nonnegative(),
});
export type Product = z.infer<typeof productSchema>;

export const demoProducts: Product[] = [
  { sku: "AV-BRK-001", name: "Ceramic Front Brake Pads", brand: "Demo", category: "Brakes", condition: "New", price_pesewas: 28500 },
  { sku: "AV-FLT-002", name: "Engine Oil Filter", brand: "Demo", category: "Filters", condition: "New", price_pesewas: 6500 },
  { sku: "AV-ELC-003", name: "12V Starter Battery", brand: "Demo", category: "Electrical", condition: "New", price_pesewas: 88000 },
  { sku: "AV-SUS-004", name: "Front Stabilizer Link", brand: "Demo", category: "Suspension", condition: "New", price_pesewas: 16500 },
  { sku: "AV-ENG-005", name: "Accessory Drive Belt", brand: "Demo", category: "Engine", condition: "New", price_pesewas: 12000 },
];

export function catalogFilters(query: string | string[] | undefined, category: string | string[] | undefined) {
  return {
    query: typeof query === "string" ? query.trim().slice(0, 80).toLowerCase() : "",
    category: categorySchema.safeParse(category).data,
  };
}

export function filterProducts(products: Product[], filters: ReturnType<typeof catalogFilters>) {
  return products.filter((product) =>
    (!filters.category || product.category === filters.category) &&
    [product.name, product.brand, product.sku].some((value) => value.toLowerCase().includes(filters.query)),
  );
}

export function formatPrice(pesewas: number) {
  return `GH₵${new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pesewas / 100)}`;
}
