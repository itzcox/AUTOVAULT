import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { sessionClient } from "@/lib/supabase/server";
import { formatPrice } from "@/features/catalog/catalog";
export const dynamic = "force-dynamic";
async function requestQuote(form: FormData) {
  "use server";
  const client = await sessionClient();
  if (!client || !(await client.auth.getUser()).data.user) redirect("/account");
  const fields = z
    .object({
      destination: z.string().trim().min(3).max(300),
      cargo: z.string().trim().min(1).max(500),
    })
    .safeParse(Object.fromEntries(form));
  if (!fields.success) redirect("/delivery?status=error");
  const { error } = await client.from("delivery_quotes").insert(fields.data);
  redirect(error ? "/delivery?status=error" : "/delivery?status=sent");
}
export default async function Delivery({
  searchParams,
}: PageProps<"/delivery">) {
  const client = await sessionClient();
  const user = client && (await client.auth.getUser()).data.user;
  const quotes =
    user && client
      ? await client
          .from("delivery_quotes")
          .select(
            "id,destination,cargo,status,road_metres,fee_pesewas,origin,note",
          )
          .eq("customer_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100)
      : null;
  if (quotes?.error) throw new Error("Could not load delivery quotes.");
  const { status } = await searchParams;
  return (
    <section className="shell staff-section">
      <h1>Delivery quotes</h1>
      <p>
        Delivery in Greater Accra is priced by road distance from the shop. Give
        the shop a destination and the parts you need to transport. Large parts
        may need a separate vehicle.
      </p>
      {status && (
        <p role="status">
          {status === "sent"
            ? "Quote requested."
            : "Check the details and try again."}
        </p>
      )}
      {user ? (
        <>
          <form className="sourcing-form" action={requestQuote}>
            <fieldset>
              <legend>Request a delivery price</legend>
              <label>
                Destination or GhanaPost GPS address
                <input
                  name="destination"
                  required
                  minLength={3}
                  maxLength={300}
                />
              </label>
              <label>
                Parts and quantities
                <input name="cargo" required maxLength={500} />
              </label>
            </fieldset>
            <Button>Request quote</Button>
          </form>
          <h2>Your recent quotes</h2>
          {quotes?.data?.map((q) => (
            <article key={q.id} className="product-card">
              <h3>{q.destination}</h3>
              <p>
                {q.cargo} · {q.status}
              </p>
              {q.fee_pesewas != null && (
                <p>
                  {formatPrice(q.fee_pesewas)} · {q.road_metres / 1000} road km
                  from {q.origin}
                </p>
              )}
              <p>{q.note}</p>
            </article>
          ))}
          {!quotes?.data?.length && <p>No delivery quotes yet.</p>}
        </>
      ) : client ? (
        <Link href="/account">Sign in to request a quote</Link>
      ) : (
        <p>
          Quotes will open when the local shop account service is connected.
        </p>
      )}
    </section>
  );
}
