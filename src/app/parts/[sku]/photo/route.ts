import { catalogClient } from "@/lib/supabase/server";
export async function GET(
  _: Request,
  { params }: RouteContext<"/parts/[sku]/photo">,
) {
  const { sku } = await params;
  const client = catalogClient();
  if (!client || sku.length > 64) return new Response(null, { status: 404 });
  const { data, error } = await client
    .from("product_photos")
    .select("jpeg")
    .eq("sku", sku)
    .maybeSingle();
  if (error) return new Response(null, { status: 503 });
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(Buffer.from(data.jpeg, "base64")), {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
