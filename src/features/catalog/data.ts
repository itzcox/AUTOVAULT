import "server-only";
import { z } from "zod";
import { catalogClient } from "@/lib/supabase/server";
import { demoProducts, productSchema } from "./catalog";

export async function readCatalog() {
  const client = catalogClient();
  if (!client) return { products: demoProducts, demo: true };
  const { data, error } = await client.from("products")
    .select("sku,name,brand,category,condition,price_pesewas").order("name").order("sku").limit(500);
  const parsed = z.array(productSchema).safeParse(data);
  if (error || !parsed.success) throw new Error("The catalogue could not be loaded.");
  return { products: parsed.data, demo: false };
}
