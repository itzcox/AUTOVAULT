import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { accountSession } from "@/features/auth/session";
import { canViewStaff } from "@/features/auth/permissions";
import { sessionClient } from "@/lib/supabase/server";
import { formatPrice } from "@/features/catalog/catalog";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

async function confirmCollection(form: FormData) {
  "use server";
  const session = await accountSession();
  if (!session.configured || !session.user || !canViewStaff(session.role)) redirect("/account");
  const id = z.uuid().safeParse(form.get("order"));
  const client = await sessionClient();
  if (!id.success || !client || form.get("confirmed") !== "on") redirect("/staff/pickups?error=1");
  const { error } = await client.rpc("collect_pickup", { order_id_arg: id.data });
  redirect(error ? "/staff/pickups?error=1" : "/staff/pickups");
}

export default async function Pickups({ searchParams }: PageProps<"/staff/pickups">) {
  const session = await accountSession();
  if (!session.configured || !session.user || !canViewStaff(session.role)) redirect("/account");
  const client = await sessionClient();
  if (!client) redirect("/account");
  const { data, error } = await client.from("pickup_orders").select("id,total_pesewas,items")
    .eq("status","reserved").order("created_at");
  if (error) throw new Error("Pickup orders could not be loaded.");
  return <section className="shell staff-section"><h1>Awaiting pickup</h1>
    {(await searchParams).error && <p role="alert">Could not complete this pickup. Check the order status.</p>}
    {!data.length && <p>No orders are awaiting collection.</p>}
    {data.map(order => <article className="product-card" key={order.id}>
      <h2>Pickup {order.id}</h2>
      <ul>{z.array(z.object({sku:z.string(),name:z.string(),quantity:z.number()})).parse(order.items)
        .map(line => <li key={line.sku}>{line.quantity} × {line.name} · {line.sku}</li>)}</ul>
      <Link href={`/orders/${order.id}`}>View pickup slip</Link>
      <p>Amount due {formatPrice(order.total_pesewas)}</p>
      <form action={confirmCollection}><input type="hidden" name="order" value={order.id} />
        <label><input required type="checkbox" name="confirmed" /> Payment received and parts handed over</label>
        <Button type="submit">Complete pickup</Button>
      </form>
    </article>)}
  </section>;
}
