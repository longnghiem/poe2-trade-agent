import type { CurrencyRatios } from '../api/schemas'

/** The three currencies the Market tab converts between. */
export type Currency = 'divine' | 'exalted' | 'chaos'

export const CURRENCIES: readonly Currency[] = ['divine', 'exalted', 'chaos']

export const CURRENCY_LABELS: Record<Currency, string> = {
  divine: 'Divine Orb',
  exalted: 'Exalted Orb',
  chaos: 'Chaos Orb',
}

/** The short names traders use, for prices in tables: "89–590 div". */
export const CURRENCY_SHORT_LABELS: Record<Currency, string> = {
  divine: 'div',
  exalted: 'ex',
  chaos: 'chaos',
}

/** `amount` of `from` in `to`: converted to Divine Orbs first, then to the target, using {@link CurrencyRatios}. */
export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  ratios: CurrencyRatios,
): number {
  // How many Divine Orbs one of each currency is worth.
  const divinesPer: Record<Currency, number> = {
    divine: 1,
    exalted: ratios.exalted_to_divine,
    chaos: ratios.chaos_to_divine,
  }
  return (amount * divinesPer[from]) / divinesPer[to]
}
