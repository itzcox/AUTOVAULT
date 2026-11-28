import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Disc3,
  Filter,
  Search,
  Settings,
  Wrench,
  Zap,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  catalogFilters,
  categories,
  conditions,
  filterProducts,
  formatPrice,
  priceBands,
} from "@/features/catalog/catalog";
import { readCatalog } from "@/features/catalog/data";
import { demoPhoto } from "@/features/catalog/demo";

const icons: Partial<Record<(typeof categories)[number], typeof Disc3>> = {
  Brakes: Disc3,
  Filters: Filter,
  Electrical: Zap,
  Suspension: Wrench,
  Engine: Settings,
};

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: PageProps<"/">) {
  const [{ q, category, ...options }, { products, demo }] = await Promise.all([
    searchParams,
    readCatalog(),
  ]);
  const filters = catalogFilters(q, category, options);
  const brands = [...new Set(products.map((product) => product.brand))].sort();
  const results = filterProducts(products, filters);
  return (
    <>
      <section className="hero">
        <Image
          src="/brake-assembly.webp"
          fill
          priority
          unoptimized
          alt=""
          className="hero-image"
          sizes="100vw"
        />
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="hero-location">Automotive spare parts · Ghana</p>
            <h1>
              Find the right
              <br /> part for your <em>car.</em>
            </h1>
            <p>Your trusted source for parts.</p>
            <Link className={buttonVariants()} href="#catalogue">
              Browse the catalogue <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
      <section
        id="catalogue"
        className="shell catalogue"
        aria-labelledby="catalogue-title"
      >
        <div className="catalogue-heading">
          <div>
            <h2 id="catalogue-title">Parts catalogue</h2>
            <nav
              className="catalogue-shortcuts"
              aria-label="Other ways to find a part"
            >
              <Link href="/vehicles">
                Search by vehicle <ArrowRight size={15} aria-hidden />
              </Link>
              <Link href="/directory">
                Explore parts by vehicle system{" "}
                <ArrowRight size={15} aria-hidden />
              </Link>
            </nav>
            <p>
              {demo
                ? "Demo products, illustrative photos and sample prices."
                : "Local development catalogue. Search by part name, part number, brand or SKU."}
            </p>
          </div>
          <form action="/#catalogue" method="get" className="catalogue-form">
            <div className="search-form">
              {filters.category && (
                <input type="hidden" name="category" value={filters.category} />
              )}
              <label className="sr-only" htmlFor="part-search">
                Search by part name, brand or SKU
              </label>
              <input
                id="part-search"
                name="q"
                placeholder="Name, part number, brand or SKU"
                defaultValue={typeof q === "string" ? q.slice(0, 80) : ""}
                maxLength={80}
              />
              <Button type="submit">
                <Search size={17} aria-hidden /> Search
              </Button>
            </div>
            <div className="catalogue-filters">
              <label>
                Brand
                <select name="brand" defaultValue={filters.brand ?? ""}>
                  <option value="">All brands</option>
                  {brands.map((brand) => (
                    <option key={brand}>{brand}</option>
                  ))}
                </select>
              </label>
              <label>
                Condition
                <select name="condition" defaultValue={filters.condition ?? ""}>
                  <option value="">Any condition</option>
                  {conditions.map((condition) => (
                    <option key={condition}>{condition}</option>
                  ))}
                </select>
              </label>
              <label>
                Price range
                <select name="price" defaultValue={filters.price ?? ""}>
                  <option value="">Any price</option>
                  {Object.entries(priceBands).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Sort by
                <select name="sort" defaultValue={filters.sort ?? ""}>
                  <option value="">Default order</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                </select>
              </label>
            </div>
          </form>
        </div>
        <nav className="category-list" aria-label="Filter by category">
          {[undefined, ...categories].map((item) => {
            const params = new URLSearchParams();
            if (filters.query) params.set("q", filters.query);
            for (const key of [
              "brand",
              "condition",
              "price",
              "sort",
            ] as const) {
              const value = filters[key];
              if (value) params.set(key, value);
            }
            if (item) params.set("category", item);
            const Icon = item ? icons[item] : null;
            return (
              <Link
                key={item ?? "all"}
                href={`/${params.size ? `?${params}` : ""}#catalogue`}
                aria-current={filters.category === item ? "true" : undefined}
              >
                {Icon && <Icon size={16} aria-hidden />}
                {item ?? "All parts"}
              </Link>
            );
          })}
        </nav>
        <p className="result-count">
          {results.length} {results.length === 1 ? "part" : "parts"}
          {filters.query ? ` matching “${filters.query}”` : ""}
        </p>
        {results.length ? (
          <ul className="product-grid">
            {results.map((product) => {
              const Icon = icons[product.category] ?? Wrench;
              const photo = demo
                ? demoPhoto(product.sku)
                : product.has_photo
                  ? `/parts/${encodeURIComponent(product.sku)}/photo`
                  : null;
              return (
                <li key={product.sku} className="product-card">
                  <Link
                    href={`/parts/${encodeURIComponent(product.sku)}`}
                    aria-label={`View ${product.name}`}
                    className="product-photo"
                  >
                    {photo ? (
                      <Image
                        src={photo}
                        alt=""
                        fill
                        unoptimized
                        sizes="(max-width: 600px) 50vw, 240px"
                      />
                    ) : (
                      <Icon size={32} aria-hidden />
                    )}
                  </Link>
                  <p className="product-category">
                    {product.category} · {product.condition}
                  </p>
                  <h3>
                    <Link href={`/parts/${encodeURIComponent(product.sku)}`}>
                      {product.name}
                    </Link>
                  </h3>
                  <p className="sku">
                    {product.brand} · {product.sku}
                  </p>
                  <p className="price">{formatPrice(product.price_pesewas)}</p>
                  {product.available === false && <p>Currently out of stock</p>}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="empty">
            <p>No parts match these filters.</p>
            <Link href="/#catalogue">Clear search and filters</Link> ·{" "}
            <Link
              href={`/requests?part=${encodeURIComponent(filters.query ?? "")}`}
            >
              Request this part
            </Link>
          </div>
        )}
      </section>
      <section className="shell sourcing-banner">
        <Image
          src="/parts-counter.webp"
          width={1200}
          height={600}
          alt=""
          unoptimized
        />
        <div>
          <h2>Can’t find your part?</h2>
          <p>
            Share your vehicle, the part number or a photo. The shop can check
            what fits.
          </p>
          <Link href="/requests" className={buttonVariants()}>
            Request a part <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
