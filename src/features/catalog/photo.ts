"use server";
import { redirect } from "next/navigation";
import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";
import { partPhoto } from "@/lib/part-photo";
export async function uploadPhoto(form: FormData) {
  const session = await accountSession();
  if (!session.configured || !session.user) redirect("/account");
  if (session.role !== "owner") redirect("/staff");
  const sku = form.get("sku"),
    file = form.get("photo");
  if (
    typeof sku !== "string" ||
    !sku ||
    sku.length > 64 ||
    !(file instanceof File)
  )
    redirect("/staff/products?status=photo-error");
  const result = await partPhoto(file);
  if ("error" in result) redirect("/staff/products?status=photo-error");
  const client = await sessionClient();
  if (!client) redirect("/account");
  const { error } = await client
    .from("product_photos")
    .upsert({ sku, jpeg: result.jpeg });
  redirect(
    error
      ? "/staff/products?status=photo-error"
      : "/staff/products?status=saved",
  );
}
