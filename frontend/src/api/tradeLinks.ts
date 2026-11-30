import { apiFetch } from './client'
import { type ParsedTradeUrl, parsedTradeUrlSchema } from './schemas'

/** Calls `POST /trade-links/parse`: the league and the search in a pasted trade-site link, and what a template can't store. */
export function parseTradeUrl(url: string): Promise<ParsedTradeUrl> {
  return apiFetch('/trade-links/parse', parsedTradeUrlSchema, {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
}
