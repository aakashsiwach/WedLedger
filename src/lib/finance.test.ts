import { describe, expect, it } from "vitest";
import { calculateBookingBalance, calculateWeddingFinance } from "./finance";

describe("wedding finance reconciliation", () => {
  it("separates booking commitment, posted installments and general expenses", () => {
    const result = calculateWeddingFinance(
      [{ id: "b1", agreed_amount_paise: 100_000, status: "booked" }, { id: "b2", agreed_amount_paise: 50_000, status: "draft" }],
      [{ booking_id: "b1", amount_paise: 40_000, status: "posted" }, { booking_id: "b1", amount_paise: 10_000, status: "reversed" }],
      [{ amount_paise: 20_000, status: "paid" }, { amount_paise: 5_000, status: "cancelled" }],
      200_000,
    );
    expect(result.commitmentPaise).toBe(100_000);
    expect(result.paidPaise).toBe(40_000);
    expect(result.duePaise).toBe(60_000);
    expect(result.expensePaise).toBe(20_000);
    expect(result.allocatedPaise).toBe(120_000);
    expect(result.budgetRemainingPaise).toBe(80_000);
    expect(result.allocationPercent).toBe(60);
  });

  it("does not report a due balance for draft or cancelled bookings", () => {
    const result = calculateBookingBalance({ id: "b2", agreed_amount_paise: 10_000, status: "draft" }, []);
    expect(result.duePaise).toBe(0);
  });

  it("clamps remaining budget to zero and handles an unset budget", () => {
    expect(calculateWeddingFinance([{ id: "b1", agreed_amount_paise: 100, status: "booked" }], [], [], 50).budgetRemainingPaise).toBe(0);
    expect(calculateWeddingFinance([], [], [], null).allocationPercent).toBe(0);
  });
  it("counts only posted payments and computes each booking balance", () => {
    const balance = calculateBookingBalance(
      { id: "b1", agreed_amount_paise: 90_000, status: "completed" },
      [{ booking_id: "b1", amount_paise: 30_000, status: "posted" }, { booking_id: "b1", amount_paise: 15_000, status: "reversed" }],
    );
    expect(balance.paidPaise).toBe(30_000);
    expect(balance.duePaise).toBe(60_000);
  });

});
