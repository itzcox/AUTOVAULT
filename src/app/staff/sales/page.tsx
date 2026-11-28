import { redirect } from "next/navigation";
import { z } from "zod";
import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";
import { formatPrice } from "@/features/catalog/catalog";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/app/orders/[id]/print-button";
export const dynamic = "force-dynamic";
export default async function Sales({
  searchParams,
}: PageProps<"/staff/sales">) {
  const user = await accountSession();
  if (!user.configured || !user.user) redirect("/account");
  if (user.role !== "owner") redirect("/staff");
  const client = await sessionClient();
  if (!client) redirect("/account");
  const requested = z.iso.date().safeParse((await searchParams).day);
  const day = requested.success
    ? requested.data
    : new Date().toISOString().slice(0, 10);
  const { data, error } = await client.rpc("daily_shop_sales", {
    shop_day: day,
  });
  if (error) throw new Error("Could not load daily sales.");
  const rows = z
    .array(
      z.object({
        channel: z.string(),
        sales: z.coerce.number(),
        total_pesewas: z.coerce.number(),
      }),
    )
    .parse(data);
  return (
    <article className="shell pickup-document">
      <h1>Daily shop sales</h1>
      <p>{day} · Accra</p>
      <form className="print-control" action="/staff/sales">
        <label>
          Report date{" "}
          <input type="date" required name="day" defaultValue={day} />
        </label>{" "}
        <Button>View sales</Button>
      </form>
      <ul>
        {rows.map((row) => (
          <li key={row.channel}>
            <strong>{row.channel}</strong>
            <p>
              {row.sales} completed sales · {formatPrice(row.total_pesewas)}
            </p>
          </li>
        ))}
      </ul>
      <p>
        Total sales{" "}
        <strong>
          {formatPrice(rows.reduce((n, r) => n + r.total_pesewas, 0))}
        </strong>
      </p>
      <div className="print-control">
        <PrintButton />
      </div>
    </article>
  );
}
