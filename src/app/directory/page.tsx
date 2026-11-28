import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { partSystems } from "@/features/catalog/directory";

export default async function Directory({
  searchParams,
}: PageProps<"/directory">) {
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const words = query.toLowerCase().split(/\s+/);
  const groups = partSystems
    .map((group) => ({
      ...group,
      parts: group.parts.filter((part) =>
        words.every((word) =>
          (group.name + " " + part).toLowerCase().includes(word),
        ),
      ),
    }))
    .filter((group) => group.parts.length);
  return (
    <section className="shell staff-section">
      <h1>Parts by vehicle system</h1>
      <p>
        Explore part names for petrol, diesel, hybrid and electric vehicles.
        Select a part to ask the shop about your vehicle.
      </p>
      <form action="/directory" className="search-form">
        <label className="sr-only" htmlFor="directory-q">
          Search part names or systems
        </label>
        <input
          id="directory-q"
          name="q"
          maxLength={100}
          defaultValue={query}
          placeholder="Search part names or systems"
        />
        <Button>Find parts</Button>
      </form>
      <div className="system-grid">
        {groups.map((group) => (
          <section key={group.name} className="system-card">
            {"photo" in group && (
              <Image
                width={100}
                height={100}
                unoptimized
                src={`/demo-parts/${group.photo}.webp`}
                alt=""
              />
            )}
            <h2>{group.name}</h2>
            <ul>
              {group.parts.map((part) => (
                <li key={part}>
                  <Link href={`/requests?part=${encodeURIComponent(part)}`}>
                    {part}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {!groups.length && <p>No matching part names.</p>}
      <Link
        className="underline"
        href={`/requests?part=${encodeURIComponent(query)}`}
      >
        Request an unlisted part
      </Link>
    </section>
  );
}
