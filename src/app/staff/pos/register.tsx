"use client";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/features/catalog/catalog";
import { takeCash } from "./sale";

type Item = { sku: string; name: string; price_pesewas: number };
export function Register({ parts, ticket }: { parts: Item[]; ticket: string }) {
  const [message, send, pending] = useActionState(takeCash, "");
  const [search, setSearch] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [cash, setCash] = useState("");
  const lines = parts
    .filter((p) => counts[p.sku] > 0)
    .map((p) => ({
      ...p,
      quantity: counts[p.sku],
      unit_pesewas: p.price_pesewas,
    }));
  const total = lines.reduce((sum, p) => sum + p.unit_pesewas * p.quantity, 0);
  const paid = Math.round(Number(cash) * 100);
  const results = parts
    .filter((p) =>
      (p.name + " " + p.sku)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .slice(0, 12);
  function quantity(sku: string, n: number) {
    setCounts((old) => ({ ...old, [sku]: Math.min(999, Math.max(0, n)) }));
  }
  return (
    <>
      <label>
        Find a part by SKU or name{" "}
        <input value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <ul>
        {results.map((p) => (
          <li key={p.sku}>
            <Button
              type="button"
              variant="outline"
              onClick={() => quantity(p.sku, (counts[p.sku] || 0) + 1)}
            >
              Add {p.name}
            </Button>{" "}
            {p.sku} · {formatPrice(p.price_pesewas)}
          </li>
        ))}
      </ul>
      <h2>Sale basket</h2>
      {!lines.length && <p>Choose a part to begin.</p>}
      <form action={send} className="account-form">
        {lines.map((p) => (
          <label key={p.sku}>
            {p.name}{" "}
            <input
              type="number"
              min={0}
              max={999}
              value={p.quantity}
              onChange={(e) => quantity(p.sku, Number(e.target.value))}
            />
          </label>
        ))}
        <p>
          Total <strong>{formatPrice(total)}</strong>
        </p>
        <input type="hidden" name="ticket" value={ticket} />
        <input
          type="hidden"
          name="basket"
          value={JSON.stringify(
            lines.map(({ sku, quantity, unit_pesewas }) => ({
              sku,
              quantity,
              unit_pesewas,
            })),
          )}
        />
        <label>
          Cash received (GH₵)
          <input
            required
            type="number"
            min="0"
            step="0.01"
            name="cash"
            value={cash}
            onChange={(e) => setCash(e.target.value)}
          />
        </label>
        {cash && paid >= total && (
          <p>
            Change due <strong>{formatPrice(paid - total)}</strong>
          </p>
        )}
        <Button disabled={pending || !lines.length || !cash || paid < total}>
          Record cash sale
        </Button>
        {message && <p role="alert">{message}</p>}
      </form>
    </>
  );
}
