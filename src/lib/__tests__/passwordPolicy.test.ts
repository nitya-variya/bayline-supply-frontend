import { describe, expect, it } from "vitest";
import { MIN_PASSWORD_LENGTH, validateNewPassword } from "../passwordPolicy";

describe("new-password policy", () => {
  it("rejects passwords shorter than the published minimum", () => {
    expect(validateNewPassword("short-pass")).toBe(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
    );
  });

  it("accepts a password at the minimum length", () => {
    expect(validateNewPassword("a".repeat(MIN_PASSWORD_LENGTH))).toBeNull();
  });
});
