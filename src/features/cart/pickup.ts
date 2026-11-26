"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { cartCookie, readCartCookie } from "./cart";

export async function reservePickup(form: FormData) {
  const client = await sessionClient();
  if (!client || !(await client.auth.getUser()).data.user) redirect("/account");
  const request = z.uuid().safeParse(form.get("request"));
  const jar = await cookies();
  const lines = readCartCookie(jar.get(cartCookie)?.value);
  if (!request.success || !lines.length) redirect("/cart");
  let quote: unknown;
  try { quote = JSON.parse(String(form.get("quote"))); } catch { quote = null; }
  const parsed = z.array(z.object({ sku: z.string(), quantity: z.number().int(), unit_pesewas: z.number().int().nonnegative() })).max(20).safeParse(quote);
  if (!parsed.success || parsed.data.length !== lines.length || !parsed.data.every((item, i) => item.sku === lines[i].sku && item.quantity === lines[i].quantity)) redirect("/cart?status=reserve-error");
  const { error } = await client.rpc("reserve_pickup", { request_id_arg: request.data, lines: parsed.data });
  if (error) redirect("/cart?status=reserve-error");
  jar.delete(cartCookie);
  redirect("/orders");
}

export async function cancelPickup(form: FormData) {
  const client = await sessionClient();
  if (!client || !(await client.auth.getUser()).data.user) redirect("/account");
  const id = z.uuid().safeParse(form.get("order"));
  if (!id.success) redirect("/orders?status=error");
  const { error } = await client.rpc("cancel_pickup", { order_id_arg: id.data });
  redirect(error ? "/orders?status=error" : "/orders");
}
