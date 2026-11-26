"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";
import { categories, conditions } from "./catalog";

const editor = z.object({
  sku: z.string().trim().min(1).max(64).regex(/^[A-Za-z0-9._-]+$/),
  name: z.string().trim().min(1).max(160),
  brand: z.string().trim().min(1).max(80),
  category: z.enum(categories),
  condition: z.enum(conditions),
  part_number: z.string().trim().max(80).transform((value) => value || null),
  price_pesewas: z.string().regex(/^\d{1,10}$/).transform(Number).pipe(z.number().int().max(2147483647)),
});

export async function saveProduct(form: FormData) {
  const session = await accountSession();
  if (!session.configured || !session.user) redirect("/account");
  if (session.role !== "owner") redirect("/staff");

  const intent = form.get("intent");
  const result = editor.safeParse(Object.fromEntries(form));
  if (!result.success || (intent !== "create" && intent !== "edit")) redirect("/staff/products?status=invalid");

  const client = await sessionClient();
  if (!client) redirect("/account");
  const active = form.get("active") === "on";
  const { sku, ...fields } = result.data;
  const query = intent === "create"
    ? client.from("products").insert({ sku, ...fields, active })
    : client.from("products").update({ ...fields, active }).eq("sku", sku);
  const { data, error } = await query.select("sku").maybeSingle();
  if (error || !data) redirect("/staff/products?status=failed");
  revalidatePath("/");
  revalidatePath("/parts/[sku]", "page");
  redirect("/staff/products?status=saved");
}
