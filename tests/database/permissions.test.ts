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
    expect(await asRole("anon", "", sql)).toHaveLength(30);
    expect(await asRole("authenticated", customer, sql)).toHaveLength(30);
    expect(await asRole("authenticated", rider, sql)).toHaveLength(30);
    expect(await asRole("authenticated", owner, sql)).toHaveLength(31);
    expect(await asRole("authenticated", staff, sql)).toHaveLength(31);
  });

  it("limits stock reads to the owner and staff", async () => {
    const sql = "select * from public.inventory";
    await expect(asRole("anon", "", sql)).rejects.toThrow(/permission denied/);
    expect(await asRole("authenticated", customer, sql)).toHaveLength(0);
    expect(await asRole("authenticated", rider, sql)).toHaveLength(0);
    expect(await asRole("authenticated", owner, sql)).toHaveLength(31);
    expect(await asRole("authenticated", staff, sql)).toHaveLength(31);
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
describe("part request access", () => {
  it("keeps contact information private and reserves review for staff", async () => {
    const id = "a0000000-0000-4000-8000-000000000001";
    const insert = `insert into public.part_requests(id,customer_name,phone,make,model,model_year,part) values ('${id}','Test','0201234567','Example','Custom',2024,'Wheel bearing')`;
    await expect(asRole("anon","",insert)).rejects.toThrow();
    await asRole("authenticated",customer,insert);
    const select = `select status from public.part_requests where id='${id}'`;
    expect(await asRole("authenticated",rider,select)).toEqual([]);
    const update = `update public.part_requests set status='Under review' where id='${id}' returning status`;
    expect(await asRole("authenticated",customer,update)).toEqual([]);
    expect(await asRole("authenticated",staff,update)).toEqual([{status:"Under review"}]);
    expect(await asRole("authenticated",customer,select)).toEqual([{status:"Under review"}]);
  });
});
describe("verified vehicle coverage",()=>{
  it("only publishes owner-entered matches for active parts",async()=>{
    const insert="insert into public.vehicle_fitments(sku,make,model,year_from,year_to,variant,source_reference) values ('AV-BRK-001','Demo','Example',2000,2002,'Test trim','Test catalogue')";
    await expect(asRole("authenticated",staff,insert)).rejects.toThrow();
    await asRole("authenticated",owner,insert);
    expect(await asRole("anon","","select sku from public.vehicle_fitments")).toEqual([{sku:"AV-BRK-001"}]);
  });
});
describe("shop counter",()=>{
  it("protects held stock, rolls back an underpayment and only records a retried sale once",async()=>{
    const id="c0000000-0000-4000-8000-000000000001";
    const sale=(cash:number,qty:number)=>`select public.counter_sale('${id}','[{"sku":"AV-FLT-022","quantity":${qty},"unit_pesewas":9500}]',${cash})`;
    const balance="select on_hand,reserved from public.inventory join public.products on id=product_id where sku='AV-FLT-022'";
    await expect(asRole("authenticated",customer,sale(20000,2))).rejects.toThrow();
    await expect(asRole("authenticated",staff,sale(200000,11))).rejects.toThrow();
    await expect(asRole("authenticated",staff,sale(500,2))).rejects.toThrow();
    expect(await asRole("authenticated",staff,balance)).toEqual([{on_hand:12,reserved:2}]);
    await asRole("authenticated",staff,sale(20000,2));
    await asRole("authenticated",staff,sale(20000,2));
    expect(await asRole("authenticated",staff,balance)).toEqual([{on_hand:10,reserved:2}]);
    expect(await asRole("authenticated",owner,"select id from public.counter_sales")).toEqual([{id}]);
    expect(await asRole("authenticated",rider,"select id from public.counter_sales")).toEqual([]);
  });
});
describe("inventory adjustments",()=>{
  it("records owner receipts once and protects reserved stock",async()=>{
    const id="d0000000-0000-4000-8000-000000000001";
    const add=`select public.adjust_stock('${id}','AV-SUS-029',4,'Supplier delivery')`;
    await expect(asRole("authenticated",staff,add)).rejects.toThrow();
    await asRole("authenticated",owner,add);
    await asRole("authenticated",owner,add);
    await expect(asRole("authenticated",owner,"select public.adjust_stock('d0000000-0000-4000-8000-000000000002','AV-SUS-029',-16,'Correction')")).rejects.toThrow();
    expect(await asRole("authenticated",owner,"select on_hand_after from public.stock_adjustments")).toEqual([{on_hand_after:16}]);
  });
});
describe("daily sales",()=>{
  it("counts completed local sales and keeps owner reports private",async()=>{
    const report="select channel,sales::integer as sales,total_pesewas::integer as total from public.daily_shop_sales((now() at time zone 'Africa/Accra')::date)";
    expect(await asRole("authenticated",staff,report)).toEqual([]);
    expect(await asRole("authenticated",owner,report)).toContainEqual({channel:"Counter cash",sales:1,total:19000});
  });
});
describe("distance delivery pricing",()=>{
  it("requires owner rates and measured road distance before quoting",async()=>{
    const submitted=await asRole("authenticated",customer,"insert into public.delivery_quotes(destination,cargo) values ('Test location','Two filters') returning id") as {id:string}[];
    const quote=(metres:number)=>`select public.review_delivery('${submitted[0].id}',${metres},'Quoted','Measured route')`;
    await expect(asRole("authenticated",staff,quote(2500))).rejects.toThrow();
    await asRole("authenticated",owner,"insert into public.delivery_rates values ('MAIN','Test origin',500,100,1000,10000)");
    await expect(asRole("authenticated",staff,quote(11000))).rejects.toThrow();
    await asRole("authenticated",staff,quote(2500));
    expect(await asRole("authenticated",customer,"select fee_pesewas from public.delivery_quotes")).toEqual([{fee_pesewas:1000}]);
    expect(await asRole("authenticated",rider,"select destination from public.delivery_quotes")).toEqual([]);
  });
});
describe("public availability",()=>{
  it("shows whether an active product can be ordered while withholding draft SKUs",async()=>{
    const sql="select sku,available from public.storefront_catalogue where sku in ('AV-BRK-006','AV-WPR-030')";
    expect(await asRole("anon","",sql)).toEqual([{sku:"AV-WPR-030",available:true}]);
    await asRole("authenticated",owner,"select public.adjust_stock('d0000000-0000-4000-8000-000000000003','AV-WPR-030',-10,'Demo count correction')");
    expect(await asRole("anon","",sql)).toEqual([{sku:"AV-WPR-030",available:false}]);
  });
});
describe("supplier photo access",()=>{
  it("withholds draft photos and prevents customer edits",async()=>{
    const sql="insert into public.product_photos values ('AV-BRK-006','/9j/abcd'),('AV-BRK-001','/9j/abcd')";
    await expect(asRole("authenticated",customer,sql)).rejects.toThrow();
    await asRole("authenticated",owner,sql);
    expect(await asRole("anon","","select sku from public.product_photos")).toEqual([{sku:"AV-BRK-001"}]);
  });
});

describe("reorder levels", () => {
  it("lets the owner set and clear thresholds without granting stock write access", async () => {
    const where = "where location_code='MAIN' and product_id=(select id from public.products where sku='AV-SUS-029')";
    const update = (level:string) => "update public.inventory set reorder_level=" + level + " " + where + " returning reorder_level";
    expect(await asRole("authenticated",staff,update("5"))).toEqual([]);
    expect(await asRole("authenticated",owner,update("0"))).toEqual([{reorder_level:0}]);
    expect(await asRole("authenticated",staff,"select reorder_level from public.inventory "+where)).toEqual([{reorder_level:0}]);
    await expect(asRole("authenticated",owner,update("-1"))).rejects.toThrow();
    await expect(asRole("authenticated",owner,"update public.inventory set on_hand=100 "+where)).rejects.toThrow();
    expect(await asRole("authenticated",owner,update("null"))).toEqual([{reorder_level:null}]);
  });
});
