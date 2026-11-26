import { expect, it } from "vitest";
import { maxCartLines, readCartCookie, setCartLine } from "../../src/features/cart/cart";

it("persists one quantity per SKU and accepts only bounded amounts", () => {
  const added = setCartLine([], "AV-1", 1)!;
  const updated = setCartLine(added, "AV-1", 3)!;
  expect(readCartCookie(JSON.stringify(updated))).toEqual([{ sku: "AV-1", quantity: 3 }]);
  expect(setCartLine(updated, "AV-1", 26)).toBeNull();
  expect(setCartLine(updated, "AV-1", 0)).toEqual([]);
});

it("rejects malformed and ambiguous browser data", () => {
  expect(readCartCookie("{")).toEqual([]);
  expect(readCartCookie('[{"sku":"AV-1","quantity":1},{"sku":"AV-1","quantity":2}]')).toEqual([]);
  expect(readCartCookie('[{"sku":"AV-1","quantity":0}]')).toEqual([]);
  expect(readCartCookie('[{"sku":"a,quote","quantity":1}]')).toEqual([]);
  const full = Array.from({ length: maxCartLines }, (_, index) => ({ sku: `AV-${index}`, quantity: 1 }));
  expect(setCartLine(full, "NEW", 1)).toBeNull();
});
