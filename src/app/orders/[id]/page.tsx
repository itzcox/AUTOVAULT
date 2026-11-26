import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { sessionClient } from "@/lib/supabase/server";
import { formatPrice } from "@/features/catalog/catalog";
import { PrintButton } from "./print-button";

export const dynamic = "force-dynamic";

const lines = z.array(z.object({
  sku: z.string(), name: z.string(), brand: z.string(), condition: z.string(),
  part_number: z.string().nullable(), quantity: z.number().int(), unit_pesewas: z.number().int(),
}));
const accraTime = new Intl.DateTimeFormat("en-GH", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Accra",
});

export default async function PickupDocument({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const client = await sessionClient();
  if (!client || !(await client.auth.getUser()).data.user) redirect("/account");
  // The customer's session and database read policy also allow authorised shop staff.
  const { data, error } = await client.from("pickup_orders")
    .select("id,status,created_at,collected_at,total_pesewas,items").eq("id", id).maybeSingle();
  if (error) throw new Error("The pickup document could not be loaded.");
  if (!data) notFound();
  const collected = data.status === "collected";
  return <article className="shell pickup-document">
    <Image src="/brand/mono-light.png" width={320} height={74} alt="AUTOVAULT Automotive Parts" unoptimized />
    <h1>{collected ? "Pickup receipt" : data.status === "cancelled" ? "Cancelled pickup" : "Pickup reservation"}</h1>
    <p>Order {data.id}</p>
    <p>Reserved {accraTime.format(new Date(data.created_at))} (Accra)</p>
    {collected && data.collected_at && <p>Collected {accraTime.format(new Date(data.collected_at))} (Accra)</p>}
    <ul>{lines.parse(data.items).map(item => <li key={item.sku}>
      <strong>{item.name}</strong><p>{item.brand} · {item.condition} · {item.sku}</p>
      {item.part_number && <p>Part number {item.part_number}</p>}
      <p>{item.quantity} × {formatPrice(item.unit_pesewas)} = {formatPrice(item.quantity * item.unit_pesewas)}</p>
    </li>)}</ul>
    <strong>{collected ? "Payment received" : "Order value"} {formatPrice(data.total_pesewas)}</strong>
    <div className="print-control"><PrintButton /></div>
  </article>;
}
