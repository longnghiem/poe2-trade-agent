import { apiFetch } from './client'
import {
  type CurrencyRatios,
  currencyRatiosSchema,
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
