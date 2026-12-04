import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { accountSession } from "@/features/auth/session";
import { canViewStaff } from "@/features/auth/permissions";
import { sessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Staff area" };
export const dynamic = "force-dynamic";

export default async function Staff() {
  const session = await accountSession();
  if (!session.configured || !session.user) redirect("/account");
  if (!canViewStaff(session.role)) {
    return <section className="shell account-section"><div className="account-card">
      <h1>Staff access required</h1>
      <p>This area is available to the shop owner and staff.</p>
      <Link className={buttonVariants()} href="/account">Back to your account</Link>
    </div></section>;
  }

  const client = await sessionClient();
  if (!client) redirect("/account");
  const { data, error } = await client.from("inventory")
    .select("on_hand,reserved,reorder_level,location_code,shelf_reference,products(sku,name)").order("product_id").order("location_code").limit(500);
  if (error) throw new Error("Inventory could not be loaded.");
  const alerts = data.filter(row => row.reorder_level != null && row.on_hand - row.reserved <= row.reorder_level);

  return (
    <section className="shell staff-section">
      <h1>Shop inventory</h1><Link className={buttonVariants({variant:"outline"})} href="/staff/delivery">Delivery desk</Link><Link href="/staff/pos" className={buttonVariants()}>Open cash register</Link>
      <Link href="/staff/requests" className={buttonVariants({ variant: "outline" })}>Part requests</Link>
      <Link href="/staff/pickups" className={buttonVariants({ variant: "outline" })}>Pickup orders</Link>
      {session.role === "owner" && <Link href="/staff/products" className={buttonVariants()}>Manage products</Link>}
      {session.role === "owner" && <Link href="/staff/stock" className={buttonVariants({variant:"outline"})}>Receive or adjust stock</Link>}{session.role === "owner" && <Link href="/staff/sales" className={buttonVariants({variant:"outline"})}>Daily sales report</Link>}<p>Signed in as {session.role}. Stock balances are managed in the local database during Phase 1.</p>
      <section><h2>Low-stock alerts</h2>{alerts.length ? <ul>{alerts.map(row => {
          const part = Array.isArray(row.products) ? row.products[0] : row.products;
          return <li key={part.sku + ":" + row.location_code}><strong>{part.name}</strong> · {part.sku} · {row.location_code} · {row.on_hand - row.reserved} available (reorder level {row.reorder_level})</li>;
        })}</ul> : <p>{data.some(row => row.reorder_level != null) ? "All monitored parts are above their reorder levels." : "No reorder levels have been set yet."}</p>}
        {session.role === "owner" && <Link className="underline" href="/staff/stock#reorder">Set reorder levels</Link>}
      </section>
      {data.length ? (
        <div className="table-scroll">
          <table>
            <caption className="sr-only">Shared inventory balances</caption>
            <thead><tr><th scope="col">Part</th><th scope="col">SKU</th><th scope="col">Location</th><th scope="col">Shelf</th><th scope="col">On hand</th><th scope="col">Reserved</th><th scope="col">Available</th></tr></thead>
            <tbody>{data.map((item) => {
              const product = Array.isArray(item.products) ? item.products[0] : item.products;
              return <tr key={`${product.sku}:${item.location_code}`}><th scope="row">{product.name}</th><td>{product.sku}</td>
                <td>{item.location_code}</td><td>{item.shelf_reference ?? "—"}</td><td>{item.on_hand}</td><td>{item.reserved}</td><td>{item.on_hand - item.reserved}</td></tr>;
            })}</tbody>
          </table>
        </div>
      ) : <p className="empty">There are no stock records yet.</p>}
    </section>
  );
}
