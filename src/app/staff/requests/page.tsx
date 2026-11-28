import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { accountSession } from "@/features/auth/session";
import { canViewStaff } from "@/features/auth/permissions";
import { sessionClient } from "@/lib/supabase/server";

const statuses = z.enum([
  "Pending",
  "Under review",
  "Available",
  "Quoted",
  "Completed",
  "Closed",
]);
async function staffClient() {
  const session = await accountSession();
  if (!session.configured || !session.user || !canViewStaff(session.role))
    redirect("/account");
  const client = await sessionClient();
  if (!client) redirect("/account");
  return client;
}
async function updateStatus(form: FormData) {
  "use server";
  const client = await staffClient();
  const id = z.uuid().parse(form.get("id"));
  const status = statuses.parse(form.get("status"));
  const previous = statuses.parse(form.get("previous"));
  const { data, error } = await client
    .from("part_requests")
    .update({ status })
    .eq("id", id)
    .eq("status", previous)
    .select("id")
    .maybeSingle();
  redirect(
    `/staff/requests?id=${id}&notice=${!error && data ? "saved" : "retry"}`,
  );
}
export default async function Queue({
  searchParams,
}: PageProps<"/staff/requests">) {
  const client = await staffClient();
  const params = await searchParams;
  const id = z.uuid().safeParse(params.id);
  if (id.success) {
    const { data: r, error } = await client
      .from("part_requests")
      .select("*")
      .eq("id", id.data)
      .maybeSingle();
    if (error) throw new Error("Request could not be loaded.");
    if (!r) redirect("/staff/requests");
    return (
      <section className="shell staff-section">
        <Link href="/staff/requests">All part requests</Link>
        <h1>{r.part}</h1>
        <p>
          {r.model_year} {r.make} {r.model}
        </p>
        <p>Part number · {r.part_number || "Unspecified"}</p>
        <p>{r.description}</p>
        <p>
          {r.customer_name} · {r.phone}
        </p>
        {r.photo && (
          <Image
            src={`data:image/jpeg;base64,${r.photo}`}
            alt="Customer’s part"
            width={400}
            height={400}
            style={{ height: "auto", maxWidth: "100%" }}
            unoptimized
          />
        )}
        {params.notice && (
          <p role="status">
            {params.notice === "saved"
              ? "Status saved."
              : "Status changed or could not be saved. Check it and retry."}
          </p>
        )}
        <form action={updateStatus}>
          <input type="hidden" name="id" value={r.id} />
          <input type="hidden" name="previous" value={r.status} />
          <label>
            Request status{" "}
            <select name="status" defaultValue={r.status}>
              {statuses.options.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <Button>Save status</Button>
        </form>
      </section>
    );
  }
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(100000)
    .catch(1)
    .parse(params.page);
  const offset = (page - 1) * 25;
  const { data, error } = await client
    .from("part_requests")
    .select("id,part,model_year,make,model,status")
    .order("created_at", { ascending: false })
    .order("id")
    .range(offset, offset + 25);
  if (error) throw new Error("Requests could not be loaded.");
  return (
    <section className="shell staff-section">
      <h1>Part requests</h1>
      {data.length ? (
        <ul>
          {data.slice(0, 25).map((r) => (
            <li key={r.id}>
              <Link href={`/staff/requests?id=${r.id}`}>
                {r.part} · {r.model_year} {r.make} {r.model} · {r.status}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No part requests on this page.</p>
      )}
      {page > 1 && <Link href={`?page=${page - 1}`}>Previous page</Link>}{" "}
      {data.length > 25 && <Link href={`?page=${page + 1}`}>Next page</Link>}
    </section>
  );
}
