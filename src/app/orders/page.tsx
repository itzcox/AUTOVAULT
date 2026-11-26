import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/features/catalog/catalog";
import { cancelPickup } from "@/features/cart/pickup";
import { sessionClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const items = z.array(z.object({ sku: z.string(), name: z.string(), quantity: z.number(), unit_pesewas: z.number() }));

export default async function Orders({ searchParams }: PageProps<"/orders">) {
  const client = await sessionClient();
  const user = client && (await client.auth.getUser()).data.user;
  if (!client || !user) redirect("/account");
  const { data, error } = await client.from("pickup_orders").select("id,items,total_pesewas,status,created_at")
    .eq("customer_id", user.id).order("created_at", { ascending: false });
  if (error) throw new Error("Orders could not be loaded.");
  return <section className="shell staff-section"><h1>Your pickup orders</h1>
    {(await searchParams).status === "error" && <p role="alert">Cancellation failed. Check the order and try again.</p>}
    {!data.length && <p>You have no pickup orders yet.</p>}
    {data.map((order) => <article className="product-card" key={order.id}>
      <h2>Pickup {order.id}</h2>
      <p>{order.status === "reserved" ? "Stock reserved · Pay at pickup" : order.status === "collected" ? "Collected at shop" : "Cancelled"}</p>
      <ul>{items.parse(order.items).map((line) => <li key={line.sku}>{line.quantity} × {line.name} · {formatPrice(line.unit_pesewas)} each</li>)}</ul>
      <p>Total {formatPrice(order.total_pesewas)}</p>
      <Link href={`/orders/${order.id}`}>View printable document</Link>
      {order.status === "reserved" && <form action={cancelPickup}><input type="hidden" name="order" value={order.id} /><Button type="submit" variant="outline">Cancel reservation</Button></form>}
    </article>)}
  </section>;
}
