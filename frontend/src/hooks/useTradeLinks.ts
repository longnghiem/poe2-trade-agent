import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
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

/** Shown when the browser blocked the new tab. */
export const TAB_BLOCKED_MESSAGE =
  'Your browser blocked the new tab. Allow pop-ups for this site, then try again.'

/**
 * Opens a search on the trade site in a new tab. The tab opens during the click, empty, and gets the
 * link when it arrives: a tab opened later would be blocked as a pop-up.
 */
export function useOpenOnTrade() {
  const tradeLinkMutation = useBuildTradeLink()
  const [isTabBlocked, setIsTabBlocked] = useState(false)

  /** Call it from a click; `onOpened` runs once the tab shows the trade site. */
  const openOnTrade = (league: string, search: TradeSearch, onOpened?: () => void) => {
    const tab = window.open('', '_blank')
    setIsTabBlocked(tab === null)
    if (!tab) return
    // The trade site can't reach back to this page through window.opener.
    tab.opener = null
    tradeLinkMutation.mutate(
      { league: league.trim(), search },
      {
        onSuccess: ({ url }) => {
          tab.location.href = url
          onOpened?.()
        },
        onError: () => tab.close(),
      },
    )
  }

  return {
    openOnTrade,
    isTabBlocked,
    error: tradeLinkMutation.error,
    isPending: tradeLinkMutation.isPending,
  }
}
