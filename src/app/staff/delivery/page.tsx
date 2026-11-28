import { redirect } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { accountSession } from "@/features/auth/session";
import { canViewStaff } from "@/features/auth/permissions";
import { sessionClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
async function context() {
  const session = await accountSession();
  if (!session.configured || !session.user || !canViewStaff(session.role))
    redirect("/account");
  const client = await sessionClient();
  if (!client) redirect("/account");
  return { client, owner: session.role === "owner" };
}
async function prices(form: FormData) {
  "use server";
  const { client, owner } = await context();
  if (!owner) redirect("/staff");
  const amount = z
    .string()
    .regex(/^\d{1,5}(\.\d{1,2})?$/)
    .transform((v) => Math.round(Number(v) * 100));
  const fields = z
    .object({
      origin: z.string().trim().min(3).max(240),
      base_pesewas: amount,
      minimum_pesewas: amount,
      per_km_pesewas: amount,
      max_metres: z.coerce
        .number()
        .positive()
        .max(1000)
        .transform((v) => Math.round(v * 1000)),
    })
    .safeParse(Object.fromEntries(form));
  if (!fields.success) redirect("/staff/delivery?status=error");
  const { error } = await client
    .from("delivery_rates")
    .upsert({ shop: "MAIN", ...fields.data });
  redirect(
    error ? "/staff/delivery?status=error" : "/staff/delivery?status=saved",
  );
}
async function review(form: FormData) {
  "use server";
  const { client } = await context();
  const result = z
    .object({
      quote_id: z.uuid(),
      decision: z.enum(["Quoted", "Unavailable"]),
      details: z.string().trim().min(1).max(300),
      km: z.coerce.number().min(0).max(1000),
    })
    .safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/staff/delivery?status=error");
  const { km, ...fields } = result.data;
  const { error } = await client.rpc("review_delivery", {
    ...fields,
    metres: Math.round(km * 1000),
  });
  redirect(
    error ? "/staff/delivery?status=error" : "/staff/delivery?status=saved",
  );
}
export default async function Review({
  searchParams,
}: PageProps<"/staff/delivery">) {
  const { client, owner } = await context();
  const [rates, queue] = await Promise.all([
    client.from("delivery_rates").select("*").eq("shop", "MAIN").maybeSingle(),
    client
      .from("delivery_quotes")
      .select("id,destination,cargo")
      .eq("status", "Requested")
      .order("created_at")
      .limit(50),
  ]);
  if (rates.error || queue.error)
    throw new Error("Could not load delivery settings.");
  const r = rates.data;
  const { status } = await searchParams;
  return (
    <section className="shell staff-section">
      <h1>Delivery desk</h1>
      {status && (
        <p role="status">
          {status === "saved"
            ? "Saved."
            : "Check the rate settings, measured distance and request status."}
        </p>
      )}
      {owner && (
        <form className="sourcing-form" action={prices}>
          <fieldset>
            <legend>Confirmed shop rates</legend>
            <label>
              Dispatch address
              <input
                name="origin"
                required
                minLength={3}
                maxLength={240}
                defaultValue={r?.origin}
              />
            </label>
            {(
              [
                ["base_pesewas", "Base fee (GH₵)"],
                ["minimum_pesewas", "Minimum fee (GH₵)"],
                ["per_km_pesewas", "Per kilometre (GH₵)"],
                ["max_metres", "Maximum road distance (km)"],
              ] as const
            ).map(([name, label]) => (
              <label key={name}>
                {label}
                <input
                  type="number"
                  min={
                    name === "per_km_pesewas" || name === "max_metres"
                      ? "0.01"
                      : "0"
                  }
                  step="0.01"
                  required
                  name={name}
                  defaultValue={
                    r ? r[name] / (name === "max_metres" ? 1000 : 100) : ""
                  }
                />
              </label>
            ))}
          </fieldset>
          <Button>Save confirmed rates</Button>
        </form>
      )}
      <h2>Awaiting a quote</h2>
      {!queue.data.length && <p>No requests waiting.</p>}
      {queue.data.map((q) => (
        <form className="sourcing-form" action={review} key={q.id}>
          <fieldset>
            <legend>{q.destination}</legend>
            <p>{q.cargo}</p>
            <input type="hidden" name="quote_id" value={q.id} />
            <label>
              Measured road distance (km)
              <input name="km" type="number" min="0" step="0.001" max="1000" />
            </label>
            <label>
              Note to customer
              <input name="details" required maxLength={300} />
            </label>
          </fieldset>
          <Button name="decision" value="Quoted" disabled={!r}>
            Send distance quote
          </Button>{" "}
          <Button variant="outline" name="decision" value="Unavailable">
            Mark unavailable
          </Button>
        </form>
      ))}
    </section>
  );
}
