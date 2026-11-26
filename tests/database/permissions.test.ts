import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const owner = "00000000-0000-4000-8000-000000000001";
const staff = "00000000-0000-4000-8000-000000000002";
const rider = "00000000-0000-4000-8000-000000000003";
const customer = "00000000-0000-4000-8000-000000000004";
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  // Stand in for the roles and auth function supplied by the Supabase stack.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
  `);
  await db.exec(await readFile("supabase/migrations/20261126175049_foundation.sql", "utf8"));
  await db.exec(await readFile("supabase/seed.sql", "utf8"));
  for (const id of [owner, staff, rider, customer]) await db.query("insert into auth.users values ($1)", [id]);
  for (const [id, role] of [[owner, "owner"], [staff, "staff"], [rider, "rider"]]) {
    await db.query("insert into public.staff_memberships values ($1, $2)", [id, role]);
  }
});

afterAll(async () => { await db?.close(); });

async function asRole(role: "anon" | "authenticated", id: string, query: string) {
  await db.exec(`set role ${role}`);
  try {
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    return (await db.query(query)).rows;
  } finally {
    await db.exec("reset role");
  }
}

describe("foundation migration", () => {
  it("publishes only active products for guests, customers and riders", async () => {
    const sql = "select sku from public.products";
    expect(await asRole("anon", "", sql)).toHaveLength(5);
    expect(await asRole("authenticated", customer, sql)).toHaveLength(5);
    expect(await asRole("authenticated", rider, sql)).toHaveLength(5);
    expect(await asRole("authenticated", owner, sql)).toHaveLength(6);
    expect(await asRole("authenticated", staff, sql)).toHaveLength(6);
  });

  it("limits stock reads to the owner and staff", async () => {
    const sql = "select * from public.inventory";
    await expect(asRole("anon", "", sql)).rejects.toThrow(/permission denied/);
    expect(await asRole("authenticated", customer, sql)).toHaveLength(0);
    expect(await asRole("authenticated", rider, sql)).toHaveLength(0);
    expect(await asRole("authenticated", owner, sql)).toHaveLength(6);
    expect(await asRole("authenticated", staff, sql)).toHaveLength(6);
  });

  it("exposes only a user's own membership and keeps stock and roles read-only", async () => {
    expect(await asRole("authenticated", staff, "select role from public.staff_memberships")).toEqual([{ role: "staff" }]);
    expect(await asRole("authenticated", customer, "select role from public.staff_memberships")).toEqual([]);
    await expect(asRole("authenticated", staff, "update public.staff_memberships set role = 'owner'")).rejects.toThrow(/permission denied/);
    await expect(asRole("authenticated", owner, "update public.inventory set on_hand = 100")).rejects.toThrow(/permission denied/);
  });

  it("rejects an impossible reserved balance", async () => {
    await expect(db.exec("update public.inventory set reserved = on_hand + 1")).rejects.toThrow(/check constraint/);
  });
});
