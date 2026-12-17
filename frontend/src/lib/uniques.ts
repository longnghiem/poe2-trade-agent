import type { UniquePrice, UniqueType } from '../api/schemas'

/** The unique categories in the order the select shows them, with their labels. */
export const UNIQUE_TYPE_OPTIONS: readonly { value: UniqueType; label: string }[] = [
  { value: 'UniqueWeapons', label: 'Weapons' },
  { value: 'UniqueArmours', label: 'Armour' },
  { value: 'UniqueAccessories', label: 'Accessories' },
  { value: 'UniqueFlasks', label: 'Flasks' },
  { value: 'UniqueJewels', label: 'Jewels' },
  { value: 'UniqueCharms', label: 'Charms' },
  { value: 'UniqueTablets', label: 'Tablets' },
]

export type UniqueSortKey = 'market_value' | 'listing_count' | 'price_divine'

/** The sorts of the popular uniques; each puts the highest value first. */
export const UNIQUE_SORT_OPTIONS: readonly { value: UniqueSortKey; label: string }[] = [
  { value: 'market_value', label: 'Market value (price × listed)' },
  { value: 'listing_count', label: 'Listed' },
  { value: 'price_divine', label: 'Price' },
]

/** How many rows the popular uniques show. */
export const MAX_UNIQUE_ROWS = 20

/**
 * The uniques at or above the price floor, highest first by the sort, at most {@link MAX_UNIQUE_ROWS}. The floor is
 * the text of the min price box, in Divine; an empty or invalid one means no floor.
 */
export function topUniques(
  prices: UniquePrice[],
  minPrice: string,
  sortBy: UniqueSortKey,
): UniquePrice[] {
  const floor = Number(minPrice)
  const hasFloor = minPrice.trim() !== '' && Number.isFinite(floor)
  return prices
    .filter((price) => !hasFloor || price.price_divine >= floor)
    .toSorted((a, b) => b[sortBy] - a[sortBy])
    .slice(0, MAX_UNIQUE_ROWS)
}
