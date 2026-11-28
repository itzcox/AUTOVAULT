import { createServer, request as forward } from "node:http";
import type { AddressInfo } from "node:net";
import { test, expect } from "@playwright/test";
test("finds a specialised part and previews a request for an unlisted vehicle", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Explore parts by vehicle system" })
    .click();
  await page.getByLabel("Search part names or systems").fill("charge port");
  await page.getByRole("button", { name: "Find parts" }).click();
  await page.getByRole("link", { name: "EV charge port", exact: true }).click();
  await expect(page.getByLabel("Part name", { exact: true })).toHaveValue(
    "EV charge port",
  );
  await page.getByLabel("Manufacturer").fill("Example Motors");
  await page.getByLabel("Model and trim").fill("City EV");
  await page.getByLabel("Manufacturing year").fill("2024");
  await page.getByRole("button", { name: "Preview request" }).click();
  await expect(page.getByRole("status")).toContainText(
    "2024 Example Motors City EV",
  );
  await expect(page.locator('img[src="/parts-counter.webp"]')).toBeVisible();
  await page.goto("/staff/requests");
  await expect(page).toHaveURL(/\/account$/);
});
test("carries the selected vehicle into a sourcing request when there is no verified match", async ({
  page,
}) => {
  await page.goto("/vehicles");
  await page.getByLabel("Manufacturer").fill("Example");
  await page.getByLabel("Model", { exact: true }).fill("City EV");
  await page.getByLabel("Model year").fill("2024");
  await page.getByRole("button", { name: "Check compatibility" }).click();
  await expect(page.getByText(/No verified matches are listed/)).toBeVisible();
  await page
    .getByRole("link", { name: "Request a part for this vehicle" })
    .click();
  await expect(page.getByLabel("Manufacturer")).toHaveValue("Example");
  await expect(page.getByLabel("Model and trim")).toHaveValue("City EV");
  await expect(page.getByLabel("Manufacturing year")).toHaveValue("2024");
});
test("serves every sample product image and the branded home-screen icons", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const images = await page
    .locator(".product-photo img")
    .evaluateAll((items) => items.map((i) => i.getAttribute("src")!));
  expect(new Set(images).size).toBe(30);
  for (const url of images) expect((await request.get(url)).ok()).toBeTruthy();
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  for (const icon of manifest.icons)
    expect((await request.get(icon.src)).ok()).toBeTruthy();
  for (const path of [
    "/staff/sales",
    "/staff/stock",
    "/staff/pos",
    "/staff/fitment",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/account$/);
  }
});

test("shows the parts directory while the local shop connection is down and recovers", async ({
  page,
  baseURL,
}) => {
  // A loopback relay lets this test disconnect the worker as well as the page.
  let connected = true;
  const relay = createServer((incoming, outgoing) => {
    if (!connected) {
      incoming.socket.destroy();
      return;
    }
    const proxy = forward(
      new URL(incoming.url || "/", baseURL),
      { method: incoming.method, headers: incoming.headers },
      (response) => {
        outgoing.writeHead(response.statusCode || 502, response.headers);
        response.pipe(outgoing);
      },
    );
    proxy.on("error", () => outgoing.destroy());
    incoming.pipe(proxy);
  });
  await new Promise<void>((resolve) => relay.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + (relay.address() as AddressInfo).port;
  try {
    await page.goto(origin);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller)
        await new Promise<void>((resolve) =>
          navigator.serviceWorker.addEventListener(
            "controllerchange",
            () => resolve(),
            { once: true },
          ),
        );
    });
    connected = false;
    await page.goto(origin + "/cart");
    await expect(
      page.getByRole("heading", { name: "Offline parts directory" }),
    ).toBeVisible();
    await page.getByText("Hybrid & electric drive", { exact: true }).click();
    await expect(
      page.getByText("EV charge port", { exact: true }),
    ).toBeVisible();
    connected = true;
    await page.getByRole("link", { name: "Try the shop again" }).click();
    await expect(
      page.getByRole("heading", { name: "Parts catalogue" }),
    ).toBeVisible();
  } finally {
    const closed = new Promise<void>((resolve) => relay.close(() => resolve()));
    relay.closeAllConnections();
    await closed;
  }
});
