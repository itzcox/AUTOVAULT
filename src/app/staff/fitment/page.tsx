import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";

const text = (max: number) => z.string().trim().min(1).max(max);
const years = z.coerce.number().int().min(1886).max(2200);
const coverage = z
  .object({
    sku: text(64),
    make: text(80),
    model: text(100),
    year_from: years,
    year_to: years,
    variant: text(160),
    source_reference: text(200),
  })
  .refine((r) => r.year_from <= r.year_to);
async function ownerClient() {
  const session = await accountSession();
  if (!session.configured || !session.user) redirect("/account");
  if (session.role !== "owner") redirect("/staff");
  const client = await sessionClient();
  if (!client) redirect("/account");
  return client;
}
async function save(form: FormData) {
  "use server";
  const client = await ownerClient();
  const result = coverage.safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/staff/fitment?status=invalid");
  const { error } = await client.from("vehicle_fitments").insert(result.data);
  redirect(
    error ? "/staff/fitment?status=failed" : "/staff/fitment?status=saved",
  );
}
async function remove(form: FormData) {
  "use server";
  const client = await ownerClient();
  const id = z.uuid().parse(form.get("id"));
  const { error } = await client.from("vehicle_fitments").delete().eq("id", id);
  redirect(
    error ? "/staff/fitment?status=failed" : "/staff/fitment?status=removed",
  );
}
export default async function Fitment({
  searchParams,
}: PageProps<"/staff/fitment">) {
  const client = await ownerClient();
  const params = await searchParams;
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(100000)
    .catch(1)
    .parse(params.page);
  const start = (page - 1) * 50;
  const { data, error } = await client
    .from("vehicle_fitments")
    .select("*")
    .order("sku")
    .order("id")
    .range(start, start + 50);
  if (error) throw new Error("Could not read vehicle coverage.");
  return (
    <section className="shell staff-section">
      <h1>Vehicle compatibility</h1>
      <p>
        Add a match after checking the exact SKU against a manufacturer or
        supplier listing. Customers can read the source reference.
      </p>
      {params.status && (
        <p role="status">
          {params.status === "saved"
            ? "Match published."
            : params.status === "removed"
              ? "Match removed."
              : "Check the SKU, years and existing matches."}
        </p>
      )}
      <form action={save} className="sourcing-form">
        <fieldset>
          <legend>Verified match</legend>
          <label>
            Product SKU
            <input name="sku" required maxLength={64} />
          </label>
          <label>
            Manufacturer
            <input name="make" required maxLength={80} />
          </label>
          <label>
            Vehicle model
            <input name="model" required maxLength={100} />
          </label>
          <label>
            Engine, trim and market
            <input name="variant" required maxLength={160} />
          </label>
          <label>
            First model year
            <input
              name="year_from"
              type="number"
              min={1886}
              max={2200}
              required
            />
          </label>
          <label>
            Last model year
            <input
              name="year_to"
              type="number"
              min={1886}
              max={2200}
              required
            />
          </label>
          <label className="wide">
            Public catalogue reference
            <input name="source_reference" required maxLength={200} />
          </label>
        </fieldset>
        <Button>Add verified match</Button>
      </form>
      <h2>Recorded matches</h2>
      {!data.length && <p>No matches on this page.</p>}
      {data.slice(0, 50).map((r) => (
        <form key={r.id} action={remove}>
          <input name="id" type="hidden" value={r.id} />
          {r.sku} · {r.make} {r.model} · {r.year_from}–{r.year_to} · {r.variant}{" "}
          <Button variant="outline">Remove match</Button>
        </form>
      ))}
      {page > 1 && <Link href={`?page=${page - 1}`}>Previous page</Link>}{" "}
      {data.length > 50 && <Link href={`?page=${page + 1}`}>Next page</Link>}
    </section>
  );
}
