import type { ConfirmedPriceRange, PriceRangeCandidate } from '../api/schemas'
import { CURRENCY_SHORT_LABELS } from './currencies'

/** What ties a candidate to a confirmed entry within one league: the item (name and base) and the mod. */
export function rangeKey(itemName: string, modText: string): string {
  return `${itemName}\n${modText}`
}

/**
 * The newest {@link ConfirmedPriceRange} per item and mod. The list comes last changed first, so the first entry for
 * a key is kept.
 */
export function newestByKey(entries: ConfirmedPriceRange[]): Map<string, ConfirmedPriceRange> {
  const newest = new Map<string, ConfirmedPriceRange>()
  for (const entry of entries) {
    const key = rangeKey(entry.item_name, entry.mod_text)
    if (!newest.has(key)) newest.set(key, entry)
  }
  return newest
}

/** The candidate's base type, e.g. "Golden Charm": its item name without the unique's name in front. */
export function baseTypeOf(candidate: PriceRangeCandidate): string {
  return candidate.item_name.slice(candidate.name.length).trim()
}

/** What's wrong with the two prices typed in the confirm form, or null when both are fine. */
export function priceError(low: string, high: string): string | null {
  const lowPrice = Number(low)
  const highPrice = Number(high)
  const typed = low.trim() !== '' && high.trim() !== ''
  if (!typed || !Number.isFinite(lowPrice) || !Number.isFinite(highPrice)) {
    return 'Type both prices.'
  }
  if (lowPrice < 0 || highPrice < 0) {
    return "Prices can't be negative."
  }
  if (lowPrice > highPrice) {
    return "The low price can't be higher than the high price."
  }
  return null
}

/** A confirmed entry's two prices for a table, e.g. "89–590 div" or "0.5–2.25 ex". */
export function formatPrices(entry: ConfirmedPriceRange): string {
  const format = (price: number) => price.toLocaleString('en-US', { maximumFractionDigits: 2 })
  return `${format(entry.low_price)}–${format(entry.high_price)} ${CURRENCY_SHORT_LABELS[entry.currency]}`
}
