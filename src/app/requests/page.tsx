import { randomUUID } from "node:crypto";
import Link from "next/link";
import Image from "next/image";
import { accountSession } from "@/features/auth/session";
import { sessionClient } from "@/lib/supabase/server";
import { RequestForm } from "./form";

export default async function Requests({
  searchParams,
}: PageProps<"/requests">) {
  const [params, session] = await Promise.all([searchParams, accountSession()]);
  const user = session.configured && session.user;
  const client = user ? await sessionClient() : null;
  const history =
    client && user
      ? await client
          .from("part_requests")
          .select("id,part,make,model,model_year,status")
          .eq("customer_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100)
      : null;
  if (history?.error) throw new Error("Could not load your requests.");
  return (
    <section className="shell sourcing">
      <div className="sourcing-intro">
        <Image
          src="/parts-counter.webp"
          width={1200}
          height={600}
          alt="Two wheel bearings being compared at a parts counter"
          unoptimized
        />
        <div>
          <h1>Request a part</h1>
          <p>
            Tell us what you drive and what you need. The shop can check fit and
            availability for any make or model.
          </p>
        </div>
      </div>
      {params.sent && user && (
        <p role="status" className="notice">
          Request received. Follow its progress below.
        </p>
      )}
      {!user && (
        <p className="notice">
          {session.configured ? (
            <Link href="/account">Sign in to send your request.</Link>
          ) : (
            "Local demo · Preview a request for any vehicle."
          )}
        </p>
      )}
      <RequestForm
        make={typeof params.make === "string" ? params.make.slice(0, 80) : ""}
        model={
          typeof params.model === "string" ? params.model.slice(0, 100) : ""
        }
        year={typeof params.year === "string" ? params.year.slice(0, 4) : ""}
        id={randomUUID()}
        part={typeof params.part === "string" ? params.part.slice(0, 160) : ""}
        enabled={!!user}
      />
      {history && (
        <section>
          <h2>Your recent requests</h2>
          {history.data?.length ? (
            <ul>
              {history.data.map((row) => (
                <li key={row.id}>
                  {row.part} · {row.model_year} {row.make} {row.model} ·{" "}
                  <strong>{row.status}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p>No requests yet.</p>
          )}
        </section>
      )}
    </section>
  );
}
