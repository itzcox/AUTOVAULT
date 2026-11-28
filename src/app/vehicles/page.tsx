import Link from "next/link";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { catalogClient } from "@/lib/supabase/server";

const vehicle = z.object({
  make: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(100),
  year: z.coerce.number().int().min(1886).max(2200),
});
function literal(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}
export default async function Vehicles({
  searchParams,
}: PageProps<"/vehicles">) {
  const params = await searchParams;
  const selected = vehicle.safeParse(params);
  const client = catalogClient();
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(100000)
    .catch(1)
    .parse(params.page);
  const start = (page - 1) * 50;
  const result =
    client && selected.success
      ? await client
          .from("vehicle_fitments")
          .select(
            "id,sku,variant,year_from,year_to,source_reference,products!inner(name,active)",
          )
          .eq("products.active", true)
          .ilike("make", literal(selected.data.make))
          .ilike("model", literal(selected.data.model))
          .lte("year_from", selected.data.year)
          .gte("year_to", selected.data.year)
          .order("sku")
          .order("id")
          .range(start, start + 50)
      : null;
  if (result?.error) throw new Error("Vehicle matches could not be loaded.");
  const query = selected.success
    ? new URLSearchParams({
        make: selected.data.make,
        model: selected.data.model,
        year: String(selected.data.year),
      })
    : null;
  return (
    <section className="shell staff-section vehicle-finder">
      <h1>Find parts for your vehicle</h1>
      <p>
        Enter your vehicle, then compare the engine, trim and market on each
        verified match.
      </p>
      <form action="/vehicles" className="sourcing-form">
        <fieldset>
          <legend>Vehicle details</legend>
          <label>
            Manufacturer
            <input
              name="make"
              maxLength={80}
              defaultValue={selected.data?.make}
              required
            />
          </label>
          <label>
            Model
            <input
              name="model"
              maxLength={100}
              defaultValue={selected.data?.model}
              required
            />
          </label>
          <label>
            Model year
            <input
              name="year"
              type="number"
              min={1886}
              max={2200}
              defaultValue={selected.data?.year}
              required
            />
          </label>
        </fieldset>
        <Button>Check compatibility</Button>
      </form>
      {selected.success && (
        <>
          <h2>
            {selected.data.year} {selected.data.make} {selected.data.model}
          </h2>
          {result?.data?.length ? (
            <ul>
              {result.data.slice(0, 50).map((r) => (
                <li key={r.id}>
                  <Link href={`/parts/${encodeURIComponent(r.sku)}`}>
                    {r.sku}
                  </Link>{" "}
                  · {r.variant} · {r.year_from}–{r.year_to}
                  <p>Source · {r.source_reference}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No verified matches are listed for this vehicle. Send a part
              request so the shop can check.
            </p>
          )}
          {page > 1 && (
            <Link href={`?${query}&page=${page - 1}`}>Previous page</Link>
          )}{" "}
          {(result?.data?.length ?? 0) > 50 && (
            <Link href={`?${query}&page=${page + 1}`}>Next page</Link>
          )}
          <Link href={`/requests?${query}`} className="underline">
            Request a part for this vehicle
          </Link>
        </>
      )}
    </section>
  );
}
