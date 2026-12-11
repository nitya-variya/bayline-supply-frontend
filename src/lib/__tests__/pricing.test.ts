import { describe, it, expect } from "vitest";
import {
  getQuantityBreakDiscount,
  getActiveQuantityBand,
  priceFor,
  lineTotalFor,
  savingsFor,
} from "../pricing";

describe("Bayline B2B pricing engine", () => {
  it("applies stacked tier and quantity-break discounts accurately in integer cents", () => {
    // List $100.00 (10000 cents)
    expect(priceFor(10000, "guest", 1)).toBe(10000);
    expect(priceFor(10000, "shop", 1)).toBe(8800); // 12% off
    expect(priceFor(10000, "fleet", 1)).toBe(8000); // 20% off

    // Fleet (20% off) + Qty 25 (12% break) => 10000 * 0.80 * 0.88 = 7040
    expect(priceFor(10000, "fleet", 25)).toBe(7040);

    // Shop (12% off) + Qty 10 (8% break) => 10000 * 0.88 * 0.92 = 8096
    expect(priceFor(10000, "shop", 10)).toBe(8096);
  });

  it("resolves quantity-break bands at exact boundary thresholds", () => {
    expect(getQuantityBreakDiscount(1)).toBe(0);
    expect(getQuantityBreakDiscount(4)).toBe(0);
    expect(getQuantityBreakDiscount(5)).toBe(0.05);
    expect(getQuantityBreakDiscount(9)).toBe(0.05);
    expect(getQuantityBreakDiscount(10)).toBe(0.08);
    expect(getQuantityBreakDiscount(24)).toBe(0.08);
    expect(getQuantityBreakDiscount(25)).toBe(0.12);

    expect(getActiveQuantityBand(12).label).toBe("10-24");
    expect(getActiveQuantityBand(30).percentage).toBe(12);
  });

  it("handles zero/negative list prices and floors quantities safely", () => {
    expect(priceFor(0, "fleet", 10)).toBe(0);
    expect(priceFor(-500, "shop", 5)).toBe(0);
    expect(lineTotalFor(5000, "guest", 0)).toBe(5000);
  });

  it("computes line totals and unit/total savings vs list price", () => {
    expect(lineTotalFor(10000, "shop", 5)).toBe(8360 * 5);
    expect(savingsFor(10000, "fleet", 1)).toEqual({
      unitSavingsCents: 2000,
      totalSavingsCents: 2000,
      percentage: 20,
    });
  });
});
