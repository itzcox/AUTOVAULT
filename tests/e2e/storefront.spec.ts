import { expect, test } from "@playwright/test";

test("loads the sample catalogue and searches within a category", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find the right part for your car.");
  await expect(page.getByText("Demo products, illustrative photos and sample prices.")).toBeVisible();
  await expect(page.getByText("30 parts", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Filters", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Engine Oil Filter" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "12V Starter Battery" })).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search by part name, brand or SKU" }).fill("battery");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("No parts match these filters.")).toBeVisible();
  await page.getByRole("link", { name: "Clear search and filters" }).click();
  await expect(page.getByText("30 parts", { exact: true })).toBeVisible();
});

test("finds a part by manufacturer number and opens its specifications", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: /Search by part name/ }).fill("demo-6pk2260");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("1 part matching")).toBeVisible();
  await page.getByRole("link", { name: "Accessory Drive Belt", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Accessory Drive Belt" })).toBeVisible();
  await expect(page.getByText("DEMO-6PK2260", { exact: true })).toBeVisible();
  const photo = page.getByRole("img", { name: "Illustrative image of accessory drive belt" });
  await expect.poll(() => photo.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  expect((await page.request.get("/parts/unknown")).status()).toBe(404);
});

test("sorts prices and applies the condition filter", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Sort by").selectOption("price-low");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.locator(".product-card").first()).toContainText("Engine Oil Filter");
  await page.getByLabel("Price range").selectOption("500-plus");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { name: "Engine Oil Filter" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "12V Starter Battery" })).toBeVisible();
  await page.getByLabel("Condition").selectOption("Used");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("No parts match these filters.")).toBeVisible();
});

test("redirects unauthenticated staff visits to the account page", async ({ page }) => {
  await page.goto("/staff");
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { name: "Your account" })).toBeVisible();
  await expect(page.getByText("Sign-in is unavailable in this local preview", { exact: false })).toBeVisible();
});

test("fits the viewport and serves the approved branding", async ({ page }) => {
  await page.goto("/");
  const image = page.locator(".hero-image");
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  const logo = page.getByRole("link", { name: "AUTOVAULT home" }).locator("img");
  await expect.poll(() => logo.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  expect((await page.request.get("/brand/favicon-32.png")).ok()).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("keeps a guest cart across reloads and recalculates quantity changes", async ({ page }) => {
  await page.goto("/parts/AV-ENG-005");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByRole("heading", { name: "Accessory Drive Belt" })).toBeVisible();
  await page.getByText("How much will delivery cost?").click();
  await expect(page.getByText(/Your subtotal covers parts only/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("1");
  await page.getByRole("spinbutton", { name: "Quantity" }).fill("2");
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByText("GH₵240.00", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

test("requires an account for order history and a printable pickup document", async ({ page }) => {
  for (const path of ["/orders", "/orders/00000000-0000-4000-8000-000000000015", "/staff/pickups"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/account$/);
  }
});
