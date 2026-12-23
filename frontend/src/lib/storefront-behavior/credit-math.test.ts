import { describe, expect, it } from 'vitest';
import { estimateCredit, monthlyPayment } from './credit-math';

describe('monthlyPayment', () => {
  it('is an annuity at 22% a year', () => {
    // 10 000 over 12 months at 22%/12: the standard annuity formula.
    expect(monthlyPayment(10_000, 12)).toBeCloseTo(935.94, 2);
  });

  it('is zero without a principal, and falls as the term grows', () => {
    expect(monthlyPayment(0, 36)).toBe(0);
    expect(monthlyPayment(-5, 36)).toBe(0);
    expect(monthlyPayment(10_000, 60)).toBeLessThan(monthlyPayment(10_000, 24));
  });
});

describe('estimateCredit', () => {
  it('takes the down payment off the price, rounded to whole units', () => {
    const { downPayment, monthly } = estimateCredit(25_555, 0.3, 36);
    expect(downPayment).toBe(7_667);
    expect(monthly).toBeCloseTo(monthlyPayment(25_555 - 7_667, 36), 6);
  });
});
