import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/features/catalog/catalog";
import { readProduct } from "@/features/catalog/data";
import { demoPhoto } from "@/features/catalog/demo";
import { changeCart } from "@/features/cart/actions";

export const dynamic = "force-dynamic";

export default async function PartDetails({ params }: PageProps<"/parts/[sku]">) {
  const { sku } = await params;
  const result = await readProduct(sku);
  if (!result) notFound();
  const { product, demo } = result;
  const photo = demo ? demoPhoto(product.sku) : product.has_photo ? `/parts/${encodeURIComponent(product.sku)}/photo` : null;
  return (
    <section className="shell account-section">
      <Link className="back-to-catalogue" href={`/?category=${encodeURIComponent(product.category)}#catalogue`}>
        <ArrowLeft size={16} aria-hidden /> Back to {product.category.toLowerCase()}
      </Link>
      <div className="part-layout">
        {photo && <figure className="part-figure">
          <Image src={photo} width={480} height={480} alt={demo ? `Illustrative image of ${product.name.toLowerCase()}` : product.name} unoptimized />
          {demo && <figcaption>Illustrative demo photo</figcaption>}
        </figure>}
      <div className="account-card part-details">
        <p className="product-category">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="price">{formatPrice(product.price_pesewas)}</p>
        <dl className="part-specs">
          <div><dt>SKU</dt><dd>{product.sku}</dd></div>
          <div><dt>Brand</dt><dd>{product.brand}</dd></div>
          {product.part_number && <div><dt>Part number</dt><dd>{product.part_number}</dd></div>}
          <div><dt>Condition</dt><dd>{product.condition}</dd></div>
        </dl>
        {demo && <p className="notice">Sample product and price. Vehicle fitment is unverified.</p>}
        <p>{product.available === false ? "Currently out of stock" : product.available === true ? "Available at the main shop" : ""}</p>
        {product.available !== false && <form action={changeCart}>
          <input type="hidden" name="sku" value={product.sku} />
          <Button type="submit" name="intent" value="add">Add to cart</Button>
        </form>}
        <Link href={`/requests?part=${encodeURIComponent(product.name)}`}>Ask about fit or availability</Link>
        <Link href="/#catalogue" className={buttonVariants({ variant: "outline" })}>Browse all parts</Link>
      </div>
      </div>
    </section>
  );
}
