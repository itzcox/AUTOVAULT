"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readProduct } from "@/features/catalog/data";
import { cartCookie, cartSku, maxCartQuantity, readCartCookie, setCartLine } from "./cart";

export async function changeCart(form: FormData) {
  const sku = cartSku.safeParse(form.get("sku"));
  const intent = form.get("intent");
  const quantityText = form.get("quantity");
  if (!sku.success || (intent !== "add" && intent !== "update" && intent !== "remove")) {
    redirect("/cart?status=invalid");
  }
  const jar = await cookies();
  const lines = readCartCookie(jar.get(cartCookie)?.value);
  const current = lines.find((line) => line.sku === sku.data)?.quantity ?? 0;
  const quantity = intent === "remove" ? 0 : intent === "add" ? current + 1
    : typeof quantityText === "string" && /^\d{1,2}$/.test(quantityText) ? Number(quantityText) : NaN;

  if (!Number.isInteger(quantity) || quantity < (intent === "remove" ? 0 : 1) || quantity > maxCartQuantity) {
    redirect("/cart?status=invalid");
  }
  if (quantity) {
    const item = await readProduct(sku.data);
    if (!item || item.product.available === false) redirect("/cart?status=unavailable");
  }
  const updated = setCartLine(lines, sku.data, quantity);
  if (!updated) redirect("/cart?status=invalid");
  const encoded = JSON.stringify(updated);
  if (encoded.length > 3500 || encodeURIComponent(encoded).length > 3800) redirect("/cart?status=invalid");
  if (updated.length === 0) jar.delete(cartCookie);
  else jar.set(cartCookie, encoded, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
  redirect("/cart");
}
