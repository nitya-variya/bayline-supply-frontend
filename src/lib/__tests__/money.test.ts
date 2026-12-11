import { describe, it, expect } from "vitest";
import { formatMoney } from "../money";

describe("formatMoney", () => {
  it("formats integer cents into USD currency strings", () => {
    expect(formatMoney(0)).toBe("$0.00");
    expect(formatMoney(6400)).toBe("$64.00");
    expect(formatMoney(1500099)).toBe("$15,000.99");
  });

  it("handles non-finite values gracefully", () => {
    expect(formatMoney(Number.NaN)).toBe("$0.00");
    expect(formatMoney(Number.POSITIVE_INFINITY)).toBe("$0.00");
  });
});
