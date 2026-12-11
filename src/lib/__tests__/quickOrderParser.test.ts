import { describe, it, expect } from "vitest";
import type { Product } from "@/data/products";
import {
  normalizeSku,
  buildSkuLookupMap,
  parseBulkOrderText,
} from "../quickOrderParser";

const TEST_CATALOG: Product[] = [
  {
    sku: "BL-BRK-1042",
    name: "Heavy-Duty Ceramic Pad Set",
    brand: "Vantro",
    category: "brakes",
    fitment: ["universal"],
    listPriceCents: 6400,
    packLabel: "Box of 1",
    moq: 1,
    stock: { status: "in_stock", hub: "Dallas Hub", quantityAvailable: 40 },
  },
  {
    sku: "BL-FLT-2010",
    name: "Spin-On Oil Filter Case",
    brand: "Kestrel",
    category: "filters",
    fitment: ["universal"],
    listPriceCents: 1850,
    packLabel: "Each",
    moq: 6,
    stock: { status: "in_stock", hub: "Dallas Hub", quantityAvailable: 120 },
  },
];

describe("Quick Order CSV & SKU line parser", () => {
  const skuMap = buildSkuLookupMap(TEST_CATALOG);

  it("normalizes SKUs case-insensitively", () => {
    expect(normalizeSku("  bl-brk-1042 ")).toBe("BL-BRK-1042");
    expect(skuMap.get("BL-BRK-1042")?.name).toBe("Heavy-Duty Ceramic Pad Set");
  });

  it("parses comma, space, x, and colon delimiters and skips CSV header", () => {
    const raw = [
      "SKU, Qty",
      "bl-brk-1042, 4",
      "BL-FLT-2010 x 10",
      "BL-BRK-1042: 2",
      "BL-FLT-2010",
    ].join("\n");

    const parsed = parseBulkOrderText(raw, skuMap);
    expect(parsed).toHaveLength(4);
    expect(parsed[0]).toMatchObject({ skuInput: "BL-BRK-1042", qty: 4, status: "matched" });
    expect(parsed[1]).toMatchObject({ skuInput: "BL-FLT-2010", qty: 10, status: "matched" });
    expect(parsed[2]).toMatchObject({ skuInput: "BL-BRK-1042", qty: 2, status: "matched" });
    // Single SKU line respects product MOQ (6)
    expect(parsed[3]).toMatchObject({ skuInput: "BL-FLT-2010", qty: 6, status: "matched" });
  });

  it("enforces MOQ on matched lines and flags unknown/invalid inputs", () => {
    const raw = ["BL-FLT-2010 2", "UNKNOWN-999, 3", "bad line with @@@"].join("\n");
    const parsed = parseBulkOrderText(raw, skuMap);

    expect(parsed[0]).toMatchObject({ skuInput: "BL-FLT-2010", qty: 6, status: "matched" });
    expect(parsed[1]).toMatchObject({ skuInput: "UNKNOWN-999", qty: 3, status: "not_found" });
    expect(parsed[2]).toMatchObject({ status: "invalid_format", product: null });
  });
});
