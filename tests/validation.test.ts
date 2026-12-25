import { describe, expect, it } from "vitest";
import { isPaymentMethod, isValidAmountRupees, isValidEmail, isValidIsoDate, PAYMENT_METHODS } from "../src/lib/validation";

describe("server mutation validation helpers",()=>{
  it("accepts real calendar dates and rejects impossible dates",()=>{
    expect(isValidIsoDate("2024-02-29")).toBe(true);
    expect(isValidIsoDate("2025-02-29")).toBe(false);
    expect(isValidIsoDate("2026-04-31")).toBe(false);
    expect(isValidIsoDate("2026-12-25")).toBe(true);
    expect(isValidIsoDate("25-12-2026")).toBe(false);
  });

  it("bounds valid email strings and rejects malformed or whitespace input",()=>{
    expect(isValidEmail("family@example.in")).toBe(true);\n    expect(isValidEmail("a".repeat(64) + "@example.in")).toBe(true);\n    expect(isValidEmail("a".repeat(65) + "@example.in")).toBe(false);\n    expect(isValidEmail("family@-example.in")).toBe(false);\n    expect(isValidEmail("family@example..in")).toBe(false);\n    expect(isValidEmail("family@@example.in")).toBe(false);
    expect(isValidEmail("family name@example.in")).toBe(false);
    expect(isValidEmail("missing-domain@")).toBe(false);
    expect(isValidEmail("x".repeat(245)+"@a.com")).toBe(false);
  });

  it("accepts positive rupee amounts and explicit zero only when allowed",()=>{
    expect(isValidAmountRupees(0)).toBe(false);
    expect(isValidAmountRupees(0,true)).toBe(true);
    expect(isValidAmountRupees(0.01)).toBe(true);
    expect(isValidAmountRupees(-1,true)).toBe(false);
    expect(isValidAmountRupees(Number.NaN)).toBe(false);
    expect(isValidAmountRupees(Infinity)).toBe(false);
    expect(isValidAmountRupees(9_000_000_001)).toBe(false);
  });

  it("only accepts the declared payment methods",()=>{
    for(const method of PAYMENT_METHODS)expect(isPaymentMethod(method)).toBe(true);
    expect(isPaymentMethod("crypto")).toBe(false);
    expect(isPaymentMethod("")).toBe(false);
  });
});
