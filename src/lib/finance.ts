export type BookingFinance = { id: string; agreed_amount_paise: number; status: string };
export type PaymentFinance = { booking_id: string; amount_paise: number; status: string };
export type ExpenseFinance = { amount_paise: number; status: string };

export function calculateWeddingFinance(
  bookings: BookingFinance[],
  payments: PaymentFinance[],
  expenses: ExpenseFinance[],
  budgetPaise: number | null,
) {
  const activeBookings = bookings.filter((booking) => booking.status === "booked" || booking.status === "completed");
  const postedPayments = payments.filter((payment) => payment.status === "posted");
  const activeExpenses = expenses.filter((expense) => expense.status !== "cancelled");
  const commitmentPaise = activeBookings.reduce((sum, booking) => sum + booking.agreed_amount_paise, 0);
  const paidPaise = postedPayments.reduce((sum, payment) => sum + payment.amount_paise, 0);
  const expensePaise = activeExpenses.reduce((sum, expense) => sum + expense.amount_paise, 0);
  const budget = budgetPaise ?? 0;
  const allocatedPaise = commitmentPaise + expensePaise;

  return {
    commitmentPaise,
    paidPaise,
    duePaise: Math.max(0, commitmentPaise - paidPaise),
    expensePaise,
    allocatedPaise,
    budgetRemainingPaise: Math.max(0, budget - allocatedPaise),
    allocationPercent: budget > 0 ? Math.min(100, Math.round((allocatedPaise / budget) * 100)) : 0,
  };
}

export function calculateBookingBalance(booking: BookingFinance, payments: PaymentFinance[]) {
  const posted = payments
    .filter((payment) => payment.booking_id === booking.id && payment.status === "posted")
    .reduce((sum, payment) => sum + payment.amount_paise, 0);
  const commitment = booking.status === "booked" || booking.status === "completed" ? booking.agreed_amount_paise : 0;
  return { paidPaise: posted, duePaise: Math.max(0, commitment - posted) };
}
