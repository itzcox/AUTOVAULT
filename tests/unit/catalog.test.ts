import { describe, expect, it } from "vitest";
import { catalogFilters, filterProducts, formatPrice } from "../../src/features/catalog/catalog";
import { demoProducts } from "../../src/features/catalog/demo";
import { canViewStaff } from "../../src/features/auth/permissions";

describe("catalogue", () => {
  it("combines SKU or name search with the category filter", () => {
    expect(filterProducts(demoProducts, catalogFilters(" av-brk ", "Brakes")).map(({ sku }) => sku)).toEqual(["AV-BRK-001", "AV-BRK-020", "AV-BRK-027"]);
    expect(filterProducts(demoProducts, catalogFilters("brake", "Filters"))).toEqual([]);
  });

  it("handles malformed and repeated query params", () => {
    expect(catalogFilters(["battery", "brake"], "other")).toEqual({ query: "", category: undefined });
    expect(catalogFilters("a".repeat(100), undefined).query).toHaveLength(80);
  });

  it("formats pesewas as Ghana cedis", () => {
    expect(formatPrice(100050)).toBe("GH₵1,000.50");
  });
});

describe("staff access", () => {
  it("allows only owner and staff", () => {
    expect(["owner", "staff", "rider", "customer", null, {}].map(canViewStaff)).toEqual([true, true, false, false, false, false]);
  });
});
