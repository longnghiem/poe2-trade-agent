import { useMutation } from '@tanstack/react-query'
import type { TradeSearch } from '../api/schemas'
import { buildTradeLink, parseTradeUrl } from '../api/tradeLinks'

export interface BuildTradeLinkVariables {
  league: string
  search: TradeSearch
}

/** Builds a trade-site link. A mutation, not a query: each Open asks once, with the numbers of that moment. */
export function useBuildTradeLink() {
  return useMutation({
    mutationFn: ({ league, search }: BuildTradeLinkVariables) => buildTradeLink(league, search),
  })
}

/** Reads a pasted trade-site link. Nothing is cached: each Import asks the backend again. */
export function useParseTradeUrl() {
  return useMutation({ mutationFn: (url: string) => parseTradeUrl(url) })
}
