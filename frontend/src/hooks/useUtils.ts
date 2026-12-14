import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchCurrencyRatios, fetchUtilsLinks, refreshCurrencyRatios } from '../api/utils'

/** The cache key of a league's currency ratios; the Refresh button writes to the same entry. */
function ratiosQueryKey(league: string) {
  return ['currencyRatios', league] as const
}

/** The league's currency ratios. The backend keeps them fresh, so the page asks again after 5 minutes at most. */
export function useCurrencyRatios(league: string) {
  return useQuery({
    queryKey: ratiosQueryKey(league),
    queryFn: () => fetchCurrencyRatios(league),
    staleTime: 5 * 60 * 1000,
    enabled: league !== '',
  })
}

/** The Refresh button: asks the backend to read the ratios again, and puts the answer in the ratios' cache. */
export function useRefreshCurrencyRatios() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (league: string) => refreshCurrencyRatios(league),
    onSuccess: (ratios) => queryClient.setQueryData(ratiosQueryKey(ratios.league), ratios),
  })
}

/** Links to poe.ninja and Craft of Exile for the league. They change only with the league, so they're kept an hour. */
export function useUtilsLinks(league: string) {
  return useQuery({
    queryKey: ['utilsLinks', league],
    queryFn: () => fetchUtilsLinks(league),
    staleTime: 60 * 60 * 1000,
    enabled: league !== '',
  })
}
