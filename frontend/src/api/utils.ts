import { z } from 'zod'
import { apiFetch } from './client'
import {
  type ConfirmedPriceRange,
  type ConfirmedPriceRangeInput,
  confirmedPriceRangeSchema,
  type CurrencyRatios,
  currencyRatiosSchema,
  type PriceRangeCandidate,
  priceRangeCandidateSchema,
  type UniquePrice,
  uniquePriceSchema,
  type UniqueType,
  type UtilsLinks,
  utilsLinksSchema,
} from './schemas'

/** The `league=…` query string; league names have spaces, e.g. "Runes of Aldur". */
function leagueParams(league: string): string {
  return new URLSearchParams({ league }).toString()
}

/** Calls `GET /utils/ratios`: the league's Divine, Exalted and Chaos ratios, both ways. */
export function fetchCurrencyRatios(league: string): Promise<CurrencyRatios> {
  return apiFetch(`/utils/ratios?${leagueParams(league)}`, currencyRatiosSchema)
}

/** Calls `POST /utils/ratios/refresh`: the ratios read from poe.ninja again (at most once a minute). */
export function refreshCurrencyRatios(league: string): Promise<CurrencyRatios> {
  return apiFetch(`/utils/ratios/refresh?${leagueParams(league)}`, currencyRatiosSchema, {
    method: 'POST',
  })
}

/** Calls `GET /utils/links`: poe.ninja's unique weapons page for the league, and Craft of Exile. */
export function fetchUtilsLinks(league: string): Promise<UtilsLinks> {
  return apiFetch(`/utils/links?${leagueParams(league)}`, utilsLinksSchema)
}

/** Calls `GET /utils/uniques`: every unique of the category, the highest market value first. */
export function fetchUniquePrices(league: string, uniqueType: UniqueType): Promise<UniquePrice[]> {
  const params = new URLSearchParams({ league, type: uniqueType })
  return apiFetch(`/utils/uniques?${params.toString()}`, z.array(uniquePriceSchema))
}

/** Calls `GET /utils/candidates`: the league's price-range candidates, the most expensive first. */
export function fetchCandidates(league: string): Promise<PriceRangeCandidate[]> {
  return apiFetch(`/utils/candidates?${leagueParams(league)}`, z.array(priceRangeCandidateSchema))
}

/** Calls `GET /utils/confirmed-candidate`: your confirmed price ranges in the league, the last changed first. */
export function fetchConfirmedRanges(league: string): Promise<ConfirmedPriceRange[]> {
  return apiFetch(
    `/utils/confirmed-candidate?${leagueParams(league)}`,
    z.array(confirmedPriceRangeSchema),
  )
}

/** Calls `POST /utils/confirmed-candidate`: saves a new confirmed price range. */
export function createConfirmedRange(
  input: ConfirmedPriceRangeInput,
): Promise<ConfirmedPriceRange> {
  return apiFetch('/utils/confirmed-candidate', confirmedPriceRangeSchema, {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

/** Calls `PUT /utils/confirmed-candidate/{id}`: replaces all fields of one of your confirmed price ranges. */
export function updateConfirmedRange(
  id: string,
  input: ConfirmedPriceRangeInput,
): Promise<ConfirmedPriceRange> {
  return apiFetch(`/utils/confirmed-candidate/${id}`, confirmedPriceRangeSchema, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

/** Calls `DELETE /utils/confirmed-candidate/{id}`. */
export function deleteConfirmedRange(id: string): Promise<void> {
  return apiFetch(`/utils/confirmed-candidate/${id}`, null, { method: 'DELETE' })
}
