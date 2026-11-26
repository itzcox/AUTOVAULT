import "server-only";
import { z } from "zod";
import { catalogClient } from "@/lib/supabase/server";
import { productSchema } from "./catalog";
import { demoProducts } from "./demo";

const publicFields = "sku,name,brand,category,condition,price_pesewas,part_number";

export async function readCatalog() {
  const client = catalogClient();
  if (!client) return { products: demoProducts, demo: true };
  const { data, error } = await client.from("products")
    .select(publicFields).eq("active", true).order("name").order("sku").limit(500);
  const parsed = z.array(productSchema).safeParse(data);
  if (error || !parsed.success) throw new Error("The catalogue could not be loaded.");
  return { products: parsed.data, demo: false };
}

export async function readProduct(sku: string) {
  if (!sku.trim() || sku.length > 64) return null;
  const client = catalogClient();
  if (!client) {
    const product = demoProducts.find((item) => item.sku === sku);
    return product ? { product, demo: true } : null;
  }
  const { data, error } = await client.from("products")
    .select(publicFields).eq("active", true).eq("sku", sku).maybeSingle();
  if (error) throw new Error("The part could not be loaded.");
  return data ? { product: productSchema.parse(data), demo: false } : null;
}

export async function readProducts(skus: string[]) {
  if (!skus.length) return [];
  const client = catalogClient();
  if (!client) return demoProducts.filter(({ sku }) => skus.includes(sku));
  const { data, error } = await client.from("products").select(publicFields).eq("active", true).in("sku", skus);
  if (error) throw new Error("Cart prices could not be loaded.");
  return z.array(productSchema).parse(data);
}
