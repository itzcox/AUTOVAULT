import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";

function cell(value: unknown) {
  const raw = String(value ?? "");
  const text = /^[\s]*[=+@-]/.test(raw) ? "'" + raw : raw;
  return '"' + text.replaceAll('"', '""') + '"';
}
export async function GET() {
  const session = await accountSession();
  if (!session.configured || !session.user || session.role !== "owner")
    return new Response(null, { status: 403 });
  const client = await sessionClient();
  if (!client) return new Response(null, { status: 503 });
  const { data, error } = await client
    .from("inventory")
    .select("location_code,shelf_reference,on_hand,reserved,products(sku,name)")
    .order("location_code")
    .order("product_id")
    .limit(1000);
  if (error) return new Response(null, { status: 503 });
  const rows = data.map((row) => {
    const product = Array.isArray(row.products)
      ? row.products[0]
      : row.products;
    return [
      product?.sku,
      product?.name,
      row.location_code,
      row.shelf_reference,
      row.on_hand,
      row.reserved,
      row.on_hand - row.reserved,
    ]
      .map(cell)
      .join(",");
  });
  return new Response(
    "\uFEFF" +
      ["SKU,Part,Location,Shelf,On hand,Reserved,Available", ...rows].join(
        "\r\n",
      ),
    {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="autovault-inventory.csv"',
        "Cache-Control": "private, no-store",
      },
    },
  );
}
