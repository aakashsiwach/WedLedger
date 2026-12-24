import { describe, expect, it } from "vitest";
import { isPaymentMethod, isValidAmountRupees, isValidEmail, isValidIsoDate } from "./validation";

describe("form validation helpers", () => {
  it("accepts real ISO dates and rejects impossible dates or alternate formats", () => {
    expect(isValidIsoDate("2026-12-24")).toBe(true);
    expect(isValidIsoDate("2026-02-29")).toBe(false);
    expect(isValidIsoDate("24-12-2026")).toBe(false);
    expect(isValidIsoDate("")).toBe(false);
  });

  it("accepts only known payment methods", () => {
    expect(isPaymentMethod("upi")).toBe(true);
    expect(isPaymentMethod("cash")).toBe(true);
    expect(isPaymentMethod("wire_me_money")).toBe(false);
    expect(isPaymentMethod("")).toBe(false);
  });

  it("validates email syntax and maximum length", () => {
    expect(isValidEmail("family@example.com")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("a".repeat(250) + "@x.co")).toBe(false);
  });

  it("checks finite non-negative rupee amounts and optional zero", () => {
    expect(isValidAmountRupees(100)).toBe(true);
    expect(isValidAmountRupees(0)).toBe(false);
    expect(isValidAmountRupees(0, true)).toBe(true);
    expect(isValidAmountRupees(-1, true)).toBe(false);
    expect(isValidAmountRupees(Number.NaN)).toBe(false);
    expect(isValidAmountRupees(9_000_000_001)).toBe(false);
  });
});
