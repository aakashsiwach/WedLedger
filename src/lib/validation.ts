export const PAYMENT_METHODS = ["cash", "upi", "paytm", "bank_transfer", "card", "cheque", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export function isValidIsoDate(value: string): boolean {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function isPaymentMethod(value: string): value is PaymentMethod {
  return (PAYMENT_METHODS as readonly string[]).includes(value);
}

export function isValidEmail(value: string): boolean {
  return /^\\S+@\\S+\\.\\S+$/.test(value) && value.length <= 254;
}

export function isValidAmountRupees(value: number, allowZero = false): boolean {
  return Number.isFinite(value) && (allowZero ? value >= 0 : value > 0) && value <= 9_000_000_000;
}
