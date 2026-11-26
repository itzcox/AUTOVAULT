import { expect, test } from "@playwright/test";

test("loads the sample catalogue and searches within a category", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find the right part for your car.");
  await expect(page.getByText("Sample products and prices for this local preview.")).toBeVisible();
  await expect(page.getByText("5 parts", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Filters", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Engine Oil Filter" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "12V Starter Battery" })).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search by part name, brand or SKU" }).fill("battery");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("No parts match these filters.")).toBeVisible();
  await page.getByRole("link", { name: "Clear search and filters" }).click();
  await expect(page.getByText("5 parts", { exact: true })).toBeVisible();
});

test("redirects unauthenticated staff visits to the account page", async ({ page }) => {
  await page.goto("/staff");
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { name: "Your account" })).toBeVisible();
  await expect(page.getByText("Account access is unavailable", { exact: false })).toBeVisible();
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
