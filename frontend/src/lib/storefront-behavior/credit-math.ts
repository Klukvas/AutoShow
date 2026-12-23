/**
 * Indicative annual rate for the estimate. The disclaimer states the final terms come
 * from the bank: the calculator turns a price tag into a monthly figure a buyer can
 * react to.
 */
export const ANNUAL_RATE = 0.22;
export const CREDIT_TERMS = [12, 24, 36, 48, 60, 84] as const;
export const DOWN_PAYMENT_STEPS = [0.2, 0.3, 0.4, 0.5] as const;
export const DEFAULT_DOWN_SHARE = 0.3;
export const DEFAULT_TERM = 36;

/** Annuity payment for `principal` over `months` at the indicative rate. */
export function monthlyPayment(principal: number, months: number): number {
  const monthlyRate = ANNUAL_RATE / 12;
  if (principal <= 0) return 0;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

export type CreditEstimate = { downPayment: number; monthly: number };

export function estimateCredit(price: number, downShare: number, term: number): CreditEstimate {
  const downPayment = Math.round(price * downShare);
  return { downPayment, monthly: monthlyPayment(price - downPayment, term) };
}
