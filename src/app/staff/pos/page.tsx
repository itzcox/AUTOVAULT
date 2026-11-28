import { randomUUID } from "node:crypto";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { accountSession } from "@/features/auth/session";
import { canViewStaff } from "@/features/auth/permissions";
import { sessionClient } from "@/lib/supabase/server";
import { formatPrice } from "@/features/catalog/catalog";
import { PrintButton } from "@/app/orders/[id]/print-button";
import { Register } from "./register";

export const dynamic = "force-dynamic";
export default async function Counter({
  searchParams,
}: PageProps<"/staff/pos">) {
  const session = await accountSession();
  if (!session.configured || !session.user || !canViewStaff(session.role))
    redirect("/account");
  const client = await sessionClient();
  if (!client) redirect("/account");
  const receipt = z.uuid().safeParse((await searchParams).receipt);
  if (receipt.success) {
    const { data, error } = await client
      .from("counter_sales")
      .select("id,created_at,lines,total_pesewas,cash_pesewas")
      .eq("id", receipt.data)
      .maybeSingle();
    if (error) throw new Error("Receipt could not be loaded.");
    if (!data) redirect("/staff/pos");
    const lines = z
      .array(
        z.object({
          name: z.string(),
          sku: z.string(),
          quantity: z.number(),
          unit_pesewas: z.number(),
        }),
      )
      .parse(data.lines);
    return (
      <article className="shell pickup-document">
        <h1>AUTOVAULT · Cash receipt</h1>
        <p>{data.id}</p>
        <p>
          {new Date(data.created_at).toLocaleString("en-GH", {
            timeZone: "Africa/Accra",
          })}{" "}
          (Accra)
        </p>
        <ul>
          {lines.map((p) => (
            <li key={p.sku}>
              {p.name} · {p.sku}
              <p>
                {p.quantity} × {formatPrice(p.unit_pesewas)}
              </p>
            </li>
          ))}
        </ul>
        <p>Total {formatPrice(data.total_pesewas)}</p>
        <p>Cash received {formatPrice(data.cash_pesewas)}</p>
        <p>Change {formatPrice(data.cash_pesewas - data.total_pesewas)}</p>
        <div className="print-control">
          <PrintButton /> <Link href="/staff/pos">Start another sale</Link>
        </div>
      </article>
    );
  }
  const { data, error } = await client
    .from("products")
    .select("sku,name,price_pesewas")
    .eq("active", true)
    .order("name")
    .limit(500);
  if (error) throw new Error("Counter catalogue could not be loaded.");
  return (
    <section className="shell staff-section">
      <h1>Shop counter</h1>
      <p>Record a cash sale against available main-shop stock.</p>
      <Register ticket={randomUUID()} parts={data} />
    </section>
  );
}
