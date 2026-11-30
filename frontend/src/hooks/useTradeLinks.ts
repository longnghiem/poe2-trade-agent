import { useMutation } from '@tanstack/react-query'
import { parseTradeUrl } from '../api/tradeLinks'

/** Reads a pasted trade-site link. Nothing is cached: each Import asks the backend again. */
export function useParseTradeUrl() {
  return useMutation({ mutationFn: (url: string) => parseTradeUrl(url) })
}
