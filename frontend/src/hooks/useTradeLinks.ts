import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { Template, TradeSearch } from '../api/schemas'
import { buildTradeLink, parseTradeUrl } from '../api/tradeLinks'
import { useLeague } from '../league/useLeague'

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

/**
 * Opens a search on the trade site in a new tab, in the league picked in the header. The tab opens
 * during the click, empty, and gets the link when it arrives: a tab opened later would be blocked as a pop-up.
 */
export function useOpenOnTrade() {
  const { league } = useLeague()
  const tradeLinkMutation = useBuildTradeLink()
  const queryClient = useQueryClient()
  // Why nothing opened: no league yet, or the browser blocked the tab.
  const [notice, setNotice] = useState<string | null>(null)

  /** Call it from a click; `onOpened` runs once the tab shows the trade site. */
  const openOnTrade = (search: TradeSearch, onOpened?: () => void) => {
    if (league.trim() === '') {
      setNotice('Choose a league at the top of the page first.')
      return
    }
    const tab = window.open('', '_blank')
    if (!tab) {
      setNotice('Your browser blocked the new tab. Allow pop-ups for this site, then try again.')
      return
    }
    setNotice(null)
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

  /**
   * Opens each template in its own tab. All tabs open during the click, empty, then get their URL (from
   * the cards' cache when it's there). Browsers allow one tab per click unless pop-ups are allowed for the site.
   */
  const openAllOnTrade = (templates: Template[]) => {
    if (league.trim() === '') {
      setNotice('Choose a league at the top of the page first.')
      return
    }
    let blocked = 0
    let failed = 0
    for (const template of templates) {
      const tab = window.open('', '_blank')
      if (!tab) {
        blocked += 1
        continue
      }
      tab.opener = null
      queryClient
        .fetchQuery(templateTradeLinkQuery(league, template))
        .then(({ url }) => {
          tab.location.href = url
        })
        .catch(() => {
          // apiFetch has logged the failure; the empty tab mustn't stay.
          tab.close()
          failed += 1
          setNotice(`${failed} of ${templates.length} templates couldn't be opened.`)
        })
    }
    setNotice(
      blocked > 0
        ? `Your browser blocked ${blocked} of ${templates.length} tabs. Click the pop-up icon in the ` +
            'address bar, choose "Always allow pop-ups and redirects", then click again.'
        : null,
    )
  }

  return {
    openOnTrade,
    openAllOnTrade,
    league,
    notice,
    error: tradeLinkMutation.error,
    isPending: tradeLinkMutation.isPending,
  }
}

/**
 * How a saved template's trade-site URL is fetched and cached: once per template, league and version
 * (a new `updated_at`, i.e. an edit, or another league asks again).
 */
function templateTradeLinkQuery(league: string, template: Template) {
  return queryOptions({
    queryKey: ['tradeLink', league, template.id, template.updated_at],
    queryFn: () => buildTradeLink(league.trim(), template),
    staleTime: Infinity,
  })
}

/**
 * The trade-site URL of a saved template in the league from the header, fetched before any click so the
 * card can be a real link. `undefined` while it loads, and without a league.
 */
export function useTemplateTradeLink(template: Template) {
  const { league } = useLeague()
  return useQuery({ ...templateTradeLinkQuery(league, template), enabled: league.trim() !== '' })
}
