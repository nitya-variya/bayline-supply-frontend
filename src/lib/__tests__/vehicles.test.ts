import { describe, it, expect } from "vitest";
import { validateVin, decodeSampleVin, SAMPLE_VINS } from "@/data/vehicles";

describe("VIN validation and sample decoder", () => {
  it("validates 17-character alphanumeric VINs excluding I, O, and Q", () => {
    expect(validateVin("")).toEqual({
      isValid: false,
      error: "Please enter a 17-character VIN.",
    });
    expect(validateVin("1FTNE3Y87MKB1234").isValid).toBe(false);
    expect(validateVin("1FTNE3Y87MKB1234O").isValid).toBe(false);
    expect(validateVin("1FTNE3Y87MKB1234!").isValid).toBe(false);
    expect(validateVin(" 1ftne3y87mkb12345 ").isValid).toBe(true);
  });

  it("decodes known commercial sample VINs case-insensitively", () => {
    const first = SAMPLE_VINS[0];
    const decoded = decodeSampleVin(first.vin.toLowerCase());
    expect(decoded).not.toBeNull();
    expect(decoded?.id).toBe(first.vehicleId);

    expect(decodeSampleVin("1HGCM82633A004352")).toBeNull();
  });
});
