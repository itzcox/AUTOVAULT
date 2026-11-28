"use server";
import { z } from "zod";
import { partPhoto } from "@/lib/part-photo";
import { redirect } from "next/navigation";
import { sessionClient } from "@/lib/supabase/server";

const field = (max: number) => z.string().trim().min(1).max(max);
const request = z.object({
  id: z.uuid(),
  customer_name: field(100),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{7,15}$/)),
  make: field(80),
  model: field(100),
  model_year: z.coerce
    .number()
    .int()
    .min(1886)
    .max(new Date().getFullYear() + 1),
  part: field(160),
  part_number: z.string().trim().max(80),
  description: z.string().trim().max(1500),
});

export async function submitRequest(_: string, form: FormData) {
  const client = await sessionClient();
  if (!client || !(await client.auth.getUser()).data.user)
    return "Sign in to send a request.";
  const parsed = request.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return "Check the year, contact number and required fields.";
  const file = form.get("photo");
  let photo: string | null = null;
  if (file instanceof File && file.size) {
    const result = await partPhoto(file);
    if ("error" in result) return result.error;
    photo = result.jpeg;
  }
  const { error } = await client
    .from("part_requests")
    .insert({ ...parsed.data, photo });
  if (error && error.code !== "23505")
    return "Your request could not be saved. Please retry.";
  redirect("/requests?sent=1");
}

export async function previewRequest(_: string, form: FormData) {
  const preview = request
    .pick({
      model_year: true,
      make: true,
      model: true,
      part: true,
      part_number: true,
    })
    .safeParse(Object.fromEntries(form));
  if (!preview.success) return "Check the vehicle year and required fields.";
  const r = preview.data;
  return `Request preview · ${r.model_year} ${r.make} ${r.model} · ${r.part} ${r.part_number}. This request has not been sent to the shop.`;
}
