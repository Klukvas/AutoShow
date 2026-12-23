import type { Currency } from '@/lib/api/types';

/**
 * Budget ceilings of the home finder, in the dealer's default currency: catalog prices
 * are compared in that currency (`priceMax` against the normalized price), so a fixed
 * dollar list would be wrong for a hryvnia or euro showroom.
 */
const BUDGET_CEILINGS: Readonly<Record<Currency, readonly number[]>> = {
  USD: [10_000, 15_000, 20_000, 30_000, 50_000],
  EUR: [10_000, 15_000, 20_000, 30_000, 50_000],
  UAH: [400_000, 600_000, 800_000, 1_200_000, 2_000_000],
};

export const FALLBACK_CURRENCY: Currency = 'USD';

export function budgetCeilings(currency: Currency | undefined): readonly number[] {
  return BUDGET_CEILINGS[currency ?? FALLBACK_CURRENCY] ?? BUDGET_CEILINGS[FALLBACK_CURRENCY];
}

/** A ceiling as the visitor's locale writes money ("25 000 $", "$25,000"), no decimals. */
export function formatBudget(amount: number, currency: Currency | undefined, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency ?? FALLBACK_CURRENCY,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(amount);
}
