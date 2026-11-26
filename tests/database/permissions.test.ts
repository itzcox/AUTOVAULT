import { readdir, readFile } from "node:fs/promises";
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
  const migrations = (await readdir("supabase/migrations")).filter((file) => file.endsWith(".sql")).sort();
  for (const file of migrations) await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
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
    expect(await asRole("anon", "", sql)).toHaveLength(18);
    expect(await asRole("authenticated", customer, sql)).toHaveLength(18);
    expect(await asRole("authenticated", rider, sql)).toHaveLength(18);
    expect(await asRole("authenticated", owner, sql)).toHaveLength(19);
    expect(await asRole("authenticated", staff, sql)).toHaveLength(19);
  });

  it("limits stock reads to the owner and staff", async () => {
    const sql = "select * from public.inventory";
    await expect(asRole("anon", "", sql)).rejects.toThrow(/permission denied/);
    expect(await asRole("authenticated", customer, sql)).toHaveLength(0);
    expect(await asRole("authenticated", rider, sql)).toHaveLength(0);
    expect(await asRole("authenticated", owner, sql)).toHaveLength(19);
    expect(await asRole("authenticated", staff, sql)).toHaveLength(19);
  });

  it("exposes only a user's own membership and keeps stock and roles read-only", async () => {
    expect(await asRole("authenticated", staff, "select role from public.staff_memberships")).toEqual([{ role: "staff" }]);
    expect(await asRole("authenticated", customer, "select role from public.staff_memberships")).toEqual([]);
    await expect(asRole("authenticated", staff, "update public.staff_memberships set role = 'owner'")).rejects.toThrow(/permission denied/);
    await expect(asRole("authenticated", owner, "update public.inventory set on_hand = 100")).rejects.toThrow(/permission denied/);
  });

  it("keeps shop locations and stock private", async () => {
    const query = "select code from public.shop_locations";
    await expect(asRole("anon", "", query)).rejects.toThrow(/permission denied/);
    expect(await asRole("authenticated", customer, query)).toEqual([]);
    expect(await asRole("authenticated", rider, query)).toEqual([]);
    expect(await asRole("authenticated", staff, query)).toEqual([{ code: "MAIN" }]);
    expect(await asRole("authenticated", owner, "select distinct location_code from public.inventory")).toEqual([{ location_code: "MAIN" }]);
  });

  it("restricts catalogue creation and edits to the owner", async () => {
    const insert = "insert into public.products (sku,name,brand,category,condition,price_pesewas) values ('AV-TEST','Test part','Demo','Engine','New',100) returning sku";
    await expect(asRole("authenticated", customer, insert)).rejects.toThrow(/row-level security/);
    await expect(asRole("authenticated", staff, insert)).rejects.toThrow(/row-level security/);
    expect(await asRole("authenticated", owner, insert)).toEqual([{ sku: "AV-TEST" }]);
    const publish = "update public.products set active=true where sku='AV-TEST' returning sku";
    expect(await asRole("authenticated", staff, publish)).toEqual([]);
    expect(await asRole("authenticated", owner, publish)).toEqual([{ sku: "AV-TEST" }]);
    expect(await asRole("anon", "", "select sku from public.products where sku='AV-TEST'")).toEqual([{ sku: "AV-TEST" }]);
  });

  it("rejects an impossible reserved balance", async () => {
    await expect(db.exec("update public.inventory set reserved = on_hand + 1")).rejects.toThrow(/check constraint/);
  });
});

it("reserves stock at server prices, handles retries and releases it once on cancellation", async () => {
  const select = "select reserved from public.inventory join public.products on id=product_id where sku='AV-ENG-005'";
  const key = "00000000-0000-4000-8000-000000000099";
  const reserve = (quantity: number, price: number) => `select public.reserve_pickup('${key}', '[{"sku":"AV-ENG-005","quantity":${quantity},"unit_pesewas":${price}}]') as id`;
  await expect(asRole("authenticated", customer, reserve(1, 1))).rejects.toThrow(/Price changed/);
  await expect(asRole("authenticated", customer, reserve(25, 12000))).rejects.toThrow(/Insufficient stock/);
  const created = await asRole("authenticated", customer, reserve(2, 12000));
  expect(await asRole("authenticated", customer, reserve(2, 12000))).toEqual(created);
  expect(await db.query(select).then(r => r.rows)).toEqual([{ reserved: 4 }]);
  expect(await asRole("authenticated", rider, "select id from public.pickup_orders")).toEqual([]);
  const id = (created[0] as { id: string }).id;
  const cancel = `select public.cancel_pickup('${id}')`;
  await expect(asRole("authenticated", rider, cancel)).rejects.toThrow();
  await asRole("authenticated", customer, cancel);
  await asRole("authenticated", customer, cancel);
  expect(await db.query(select).then(r => r.rows)).toEqual([{ reserved: 2 }]);
});

it("deducts collected parts once and restricts handover to staff", async () => {
  const result = await asRole("authenticated",customer,
    `select public.reserve_pickup('00000000-0000-4000-8000-000000000101','[{"sku":"AV-ENG-005","quantity":1,"unit_pesewas":12000}]') as id`);
  const id = (result[0] as {id: string}).id;
  const collect = `select public.collect_pickup('${id}')`;
  await expect(asRole("authenticated",customer,collect)).rejects.toThrow(/Staff access required/);
  await asRole("authenticated",staff,collect);
  await asRole("authenticated",staff,collect);
  await expect(asRole("authenticated",customer,`select public.cancel_pickup('${id}')`)).rejects.toThrow(/Already collected/);
  expect((await db.query("select on_hand,reserved from public.inventory join public.products on id=product_id where sku='AV-ENG-005'")).rows)
    .toEqual([{on_hand:11,reserved:2}]);
});
