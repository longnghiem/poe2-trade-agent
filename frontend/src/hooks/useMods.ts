import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { searchMods } from '../api/mods'

/** The backend only searches from this many characters on. */
export const MIN_MOD_QUERY_LENGTH = 2

/** The mods that match `query`. Nothing is fetched while the query is shorter than {@link MIN_MOD_QUERY_LENGTH}. */
export function useModSearch(query: string) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: ['mods', trimmed],
    queryFn: () => searchMods(trimmed),
    enabled: trimmed.length >= MIN_MOD_QUERY_LENGTH,
    // The mod list only changes with a game patch, so a search is never fetched twice.
    staleTime: Infinity,
    // Keeps the last results on screen while the next search loads, so the list doesn't flicker.
    placeholderData: keepPreviousData,
  })
}
