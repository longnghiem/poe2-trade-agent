import { apiFetch } from './client'
import {
  type ParsedTradeUrl,
  parsedTradeUrlSchema,
  type TradeLink,
  tradeLinkSchema,
  type TradeSearch,
} from './schemas'

/** Calls `POST /trade-links`: the trade-site link that opens `search` in `league`. */
export function buildTradeLink(league: string, search: TradeSearch): Promise<TradeLink> {
  return apiFetch('/trade-links', tradeLinkSchema, {
    method: 'POST',
    body: JSON.stringify({ league, search }),
  })
}

/** Calls `POST /trade-links/parse`: the league and the search in a pasted trade-site link, and what a template can't store. */
export function parseTradeUrl(url: string): Promise<ParsedTradeUrl> {
  return apiFetch('/trade-links/parse', parsedTradeUrlSchema, {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
}
