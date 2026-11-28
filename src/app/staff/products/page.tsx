import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { accountSession } from "@/features/auth/session";
import { categories, conditions, productSchema, type Product } from "@/features/catalog/catalog";
import { uploadPhoto } from "@/features/catalog/photo";
import { saveProduct } from "@/features/catalog/manage";
import { sessionClient } from "@/lib/supabase/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

const rows = z.array(productSchema.extend({ active: z.boolean() }));

function ProductEditor({ product }: { product?: Product & { active: boolean } }) {
  return (
    <form action={saveProduct} className="account-form">
      <input type="hidden" name="intent" value={product ? "edit" : "create"} />
      <label>SKU <input required name="sku" maxLength={64} pattern="[A-Za-z0-9._\-]+" defaultValue={product?.sku} readOnly={!!product} /></label>
      <label>Part name <input required name="name" maxLength={160} defaultValue={product?.name} /></label>
      <label>Brand <input required name="brand" maxLength={80} defaultValue={product?.brand} /></label>
      <label>Manufacturer part number <input name="part_number" maxLength={80} defaultValue={product?.part_number ?? ""} /></label>
      <label>Category <select name="category" defaultValue={product?.category}>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Condition <select name="condition" defaultValue={product?.condition}>{conditions.map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>Price in pesewas <input required name="price_pesewas" inputMode="numeric" pattern="[0-9]{1,10}" defaultValue={product?.price_pesewas} /></label>
      <label className="publish-option"><input type="checkbox" name="active" defaultChecked={product?.active} /> Published in catalogue</label>
      <Button type="submit">{product ? "Save changes" : "Create product"}</Button>
    </form>
  );
}

export default async function StaffProducts({ searchParams }: PageProps<"/staff/products">) {
  const [session, { status }] = await Promise.all([accountSession(), searchParams]);
  if (!session.configured || !session.user) redirect("/account");
  if (session.role !== "owner") redirect("/staff");
  const client = await sessionClient();
  if (!client) redirect("/account");

  const { data, error } = await client.from("products")
    .select("sku,name,brand,category,condition,price_pesewas,part_number,active").order("name").order("sku").limit(500);
  if (error) throw new Error("Products could not be loaded.");
  const products = rows.parse(data);

  return (
    <section className="shell staff-section">
      <Link href="/staff" className="back-to-catalogue">Back to inventory</Link>
      <h1>Manage products</h1><Link className="underline" href="/staff/fitment">Manage vehicle compatibility</Link>
      {status === "saved" && <p className="notice" role="status">Product saved.</p>}
      {status === "photo-error" && <p role="alert">Photo could not be saved. Choose a JPEG, PNG or WebP up to 750 KB.</p>}
      {status === "invalid" && <p className="notice" role="alert">Check the fields and try again.</p>}
      {status === "failed" && <p className="notice" role="alert">The product could not be saved. Check the SKU and try again.</p>}
      <details className="account-card product-editor"><summary>Add a product</summary><ProductEditor /></details>
      {products.map((product) => (
        <details key={product.sku} className="account-card product-editor">
          <summary>{product.name} · {product.active ? "Published" : "Draft"}</summary>
          <ProductEditor product={product} />
          <form action={uploadPhoto} className="account-form"><input type="hidden" name="sku" value={product.sku}/><label>Product photo (JPEG, PNG or WebP, up to 750 KB)<input type="file" name="photo" required accept="image/jpeg,image/png,image/webp"/></label><Button variant="outline">Save product photo</Button></form>
        </details>
      ))}
    </section>
  );
}
