import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ConfirmedPriceRangeInput, UniqueType } from '../api/schemas'
import {
  createConfirmedRange,
  deleteConfirmedRange,
  fetchCandidates,
  fetchConfirmedRanges,
  fetchCurrencyRatios,
  fetchUniquePrices,
  fetchUtilsLinks,
  refreshCurrencyRatios,
  updateConfirmedRange,
} from '../api/utils'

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

/** Every unique of the category. The backend reads poe.ninja hourly, so the page asks it again after 10 minutes. */
export function useUniquePrices(league: string, uniqueType: UniqueType) {
  return useQuery({
    queryKey: ['uniquePrices', league, uniqueType],
    queryFn: () => fetchUniquePrices(league, uniqueType),
    staleTime: 10 * 60 * 1000,
    enabled: league !== '',
  })
}

/** The league's price-range candidates. The backend computes them once a day, so the page keeps them an hour. */
export function useCandidates(league: string) {
  return useQuery({
    queryKey: ['candidates', league],
    queryFn: () => fetchCandidates(league),
    staleTime: 60 * 60 * 1000,
    enabled: league !== '',
  })
}

/** The cache key of every league's confirmed list; each change reloads them all. */
const CONFIRMED_QUERY_KEY = ['confirmedRanges'] as const

/** Your confirmed price ranges in the league, the last changed first. */
export function useConfirmedRanges(league: string) {
  return useQuery({
    queryKey: [...CONFIRMED_QUERY_KEY, league],
    queryFn: () => fetchConfirmedRanges(league),
    enabled: league !== '',
  })
}

export interface SaveConfirmedRangeVariables {
  /** The entry to replace; a new entry is saved when it's missing. */
  id?: string
  input: ConfirmedPriceRangeInput
}

/** Saves a new confirmed price range, or replaces one when `id` is given; then the lists are loaded again. */
export function useSaveConfirmedRange() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: SaveConfirmedRangeVariables) =>
      id === undefined ? createConfirmedRange(input) : updateConfirmedRange(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CONFIRMED_QUERY_KEY }),
  })
}

/** Deletes a confirmed price range; then the lists are loaded again. */
export function useDeleteConfirmedRange() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteConfirmedRange(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CONFIRMED_QUERY_KEY }),
  })
}
