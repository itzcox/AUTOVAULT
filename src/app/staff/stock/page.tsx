import { randomUUID } from "node:crypto";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
async function ownerClient() {
  const session = await accountSession();
  if (!session.configured || !session.user) redirect("/account");
  if (session.role !== "owner") redirect("/staff");
  const client = await sessionClient();
  if (!client) redirect("/account");
  return client;
}
async function record(form: FormData) {
  "use server";
  const client = await ownerClient();
  const result = z
    .object({
      ticket: z.uuid(),
      item_sku: z.string().trim().min(1).max(64),
      change_by: z.coerce
        .number()
        .int()
        .min(-100000)
        .max(100000)
        .refine((n) => n !== 0),
      explanation: z.string().trim().min(3).max(200),
    })
    .safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/staff/stock?status=invalid");
  const { error } = await client.rpc("adjust_stock", result.data);
  redirect(error ? "/staff/stock?status=failed" : "/staff/stock?status=saved");
}
async function setReorderLevel(form: FormData) {
  "use server";
  const client = await ownerClient();
  const fields = z.object({
    sku: z.string().trim().min(1).max(64),
    level: z.union([z.literal(""), z.string().regex(/^[0-9]{1,6}$/).transform(Number).pipe(z.number().max(100000))]),
  }).safeParse(Object.fromEntries(form));
  if (!fields.success) redirect("/staff/stock?status=reorder-error#reorder");
  const product = await client.from("products").select("id").eq("sku",fields.data.sku).maybeSingle();
  if (product.error || !product.data) redirect("/staff/stock?status=reorder-error#reorder");
  const result = await client.from("inventory").update({reorder_level: fields.data.level === "" ? null : fields.data.level})
    .eq("product_id",product.data.id).eq("location_code","MAIN").select("product_id").maybeSingle();
  redirect(result.error || !result.data ? "/staff/stock?status=reorder-error#reorder" : "/staff/stock?status=reorder-saved#reorder");
}
export default async function Stock({
  searchParams,
}: PageProps<"/staff/stock">) {
  const client = await ownerClient();
  const { data, error } = await client
    .from("stock_adjustments")
    .select("id,delta,reason,on_hand_after,recorded_at,products(sku,name)")
    .order("recorded_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Stock history could not be loaded.");
  const params = await searchParams;
  return (
    <section className="shell staff-section">
      <Link href="/staff">Shop inventory</Link>
      <h1>Receive or adjust stock</h1>
      <a className="underline" href="/staff/stock/export" download>Download inventory CSV</a>
      <p>
        Enter a positive quantity for stock received or a negative quantity for
        a correction. Reserved units remain allocated to customers.
      </p>
      {params.status && !String(params.status).startsWith("reorder-") && (
        <p role="status">
          {params.status === "saved"
            ? "Stock adjustment recorded."
            : "Check the SKU, quantity and available stock."}
        </p>
      )}
      <form action={record} className="sourcing-form">
        <input type="hidden" name="ticket" value={randomUUID()} />
        <fieldset>
          <legend>Main shop</legend>
          <label>
            Product SKU
            <input name="item_sku" required maxLength={64} />
          </label>
          <label>
            Quantity change
            <input
              name="change_by"
              required
              type="number"
              min={-100000}
              max={100000}
            />
          </label>
          <label className="wide">
            Reason or supplier reference
            <input name="explanation" required minLength={3} maxLength={200} />
          </label>
        </fieldset>
        <Button>Record adjustment</Button>
      </form>
      <section id="reorder"><h2>Main shop reorder levels</h2>
        <p>Alert staff when available units reach this level. Leave it blank to turn off alerts for the part.</p>
        {params.status === "reorder-saved" && <p role="status">Reorder level saved.</p>}
        {params.status === "reorder-error" && <p role="alert">Enter a SKU with a main-shop stock record and a whole number from 0 to 100,000, or leave the level blank.</p>}
        <form action={setReorderLevel} className="sourcing-form"><fieldset><legend>Stock alert</legend>
          <label>Product SKU<input name="sku" required maxLength={64}/></label>
          <label>Reorder level<input name="level" type="number" min="0" max="100000" step="1"/></label>
        </fieldset><Button>Save reorder level</Button></form>
      </section><h2>Latest adjustments</h2>
      {data.length ? (
        <ul>
          {data.map((row) => {
            const p = Array.isArray(row.products)
              ? row.products[0]
              : row.products;
            return (
              <li key={row.id}>
                {p?.name} · {p?.sku} · {row.delta > 0 ? "+" : ""}
                {row.delta} → {row.on_hand_after} on hand · {row.reason} ·{" "}
                {new Date(row.recorded_at).toLocaleString("en-GH", {
                  timeZone: "Africa/Accra",
                })}
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No adjustments recorded.</p>
      )}
    </section>
  );
}
