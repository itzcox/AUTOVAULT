import { randomUUID } from "node:crypto";
import { reservePickup } from "@/features/cart/pickup";
import { supabaseConfig } from "@/lib/supabase/config";
import Link from "next/link";
import { cookies } from "next/headers";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/features/catalog/catalog";
import { readProducts } from "@/features/catalog/data";
import { changeCart } from "@/features/cart/actions";
import { cartCookie, maxCartQuantity, readCartCookie } from "@/features/cart/cart";

export const dynamic = "force-dynamic";

export default async function Cart({ searchParams }: PageProps<"/cart">) {
  const [jar, { status }] = await Promise.all([cookies(), searchParams]);
  const lines = readCartCookie(jar.get(cartCookie)?.value);
  const products = new Map((await readProducts(lines.map(({ sku }) => sku))).map((product) => [product.sku, product]));
  const items = lines.map((entry) => ({ ...entry, product: products.get(entry.sku) }));
  const total = items.reduce((sum, { quantity, product }) => sum + quantity * (product?.price_pesewas ?? 0), 0);

  return (
    <section className="shell staff-section">
      <h1>Your cart</h1>
      {status === "invalid" && <p className="notice" role="alert">Check the quantity or remove an item before adding another.</p>}
      {status === "unavailable" && <p className="notice" role="alert">That part is unavailable. Check its listing or request it from the shop.</p>}
      {items.length ? (
        <>
          <ul className="cart-list">
            {items.map(({ sku, quantity, product }) => (
              <li className="product-card" key={sku}>
                <h2>{product ? <Link href={`/parts/${encodeURIComponent(sku)}`}>{product.name}</Link> : "Part no longer listed"}</h2>
                <p className="sku">{sku}{product && ` · ${formatPrice(product.price_pesewas)} each` }</p>
                <form action={changeCart} className="cart-actions">
                  <input type="hidden" name="sku" value={sku} />
                  {product?.available === false && <Link href={`/requests?part=${encodeURIComponent(product.name)}`}>Out of stock · Request part</Link>}
                  {product && product.available !== false && (
                    <>
                      <label>Quantity <input name="quantity" type="number" required min={1} max={maxCartQuantity} defaultValue={quantity} /></label>
                      <Button name="intent" value="update" type="submit">Update</Button>
                    </>
                  )}
                  <Button name="intent" value="remove" type="submit" formNoValidate variant="outline">Remove</Button>
                </form>
              </li>
            ))}
          </ul>
          <p><strong>Subtotal for listed parts</strong> {formatPrice(total)}</p>
          <details>
            <summary>How much will delivery cost?</summary>
            <p>Delivery fees will depend on road distance from the shop. The shop address and rate per kilometre are still being confirmed. Your subtotal covers parts only.</p>
            <p>Delivery booking is coming later. Engines, gearboxes and large body panels may need separate transport.</p>
          <Link className="underline" href="/delivery">Delivery quotes</Link></details>
          {supabaseConfig() && items.every(({ product }) => product && product.available !== false) ? <form action={reservePickup}>
            <p>Reserve these parts at the main shop. Payment is due at pickup.</p>
            <input type="hidden" name="request" value={randomUUID()} />
            <input type="hidden" name="quote" value={JSON.stringify(items.map(({ sku,quantity,product }) => ({sku,quantity,unit_pesewas: product?.price_pesewas})))} />
            <Button type="submit">Reserve for shop pickup</Button>
          </form> : <p>Pickup reservations require the local shop database and listed stock.</p>}
          {status === "reserve-error" && <p role="alert">The reservation could not be placed. Review current prices and stock before retrying.</p>}
        </>
      ) : <p>Your cart is empty.</p>}
      <Link className={buttonVariants({ variant: "outline" })} href="/#catalogue">Continue browsing</Link>
    </section>
  );
}
