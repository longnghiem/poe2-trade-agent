import { useQuery } from '@tanstack/react-query'
import { fetchLeagues } from '../api/leagues'

/**
 * The current leagues, the challenge league first. The backend refreshes them once an hour, so the page
 * keeps them an hour too. Nothing is fetched while `enabled` is false (logged out).
 */
export function useLeagues(enabled: boolean) {
  return useQuery({
    queryKey: ['leagues'],
    queryFn: fetchLeagues,
    staleTime: 60 * 60 * 1000,
    enabled,
  })
}
