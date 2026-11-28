"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { accountSession } from "@/features/auth/session";
import { canViewStaff } from "@/features/auth/permissions";
import { sessionClient } from "@/lib/supabase/server";
export async function takeCash(_: string, form: FormData) {
  const session = await accountSession();
  if (!session.configured || !session.user || !canViewStaff(session.role))
    redirect("/account");
  const client = await sessionClient();
  if (!client) redirect("/account");
  const ticket = z.uuid().safeParse(form.get("ticket"));
  const amount = z
    .string()
    .regex(/^\d{1,9}(\.\d{1,2})?$/)
    .safeParse(form.get("cash"));
  if (!amount.success || !ticket.success)
    return "Check the receipt and cash amount.";
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("basket")));
  } catch {
    return "Check the sale basket.";
  }
  const basket = z
    .array(
      z.object({
        sku: z.string().min(1).max(64),
        quantity: z.number().int().min(1).max(999),
        unit_pesewas: z.number().int().nonnegative(),
      }),
    )
    .min(1)
    .max(50)
    .safeParse(raw);
  if (!basket.success)
    return "Check the sale quantities (up to 50 distinct parts).";
  const { error } = await client.rpc("counter_sale", {
    ticket: ticket.data,
    basket: basket.data,
    cash: Math.round(Number(amount.data) * 100),
  });
  if (error)
    return "Sale could not be recorded. Check available stock, prices and cash received.";
  redirect(`/staff/pos?receipt=${ticket.data}`);
}
