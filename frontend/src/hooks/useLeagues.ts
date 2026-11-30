import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchLeagues } from '../api/leagues'

/** Key under which the last picked league is kept in localStorage. */
const LEAGUE_KEY = 'poe2.league'

/** The current leagues, the challenge league first. The backend refreshes them once an hour, so the page keeps them an hour too. */
export function useLeagues() {
  return useQuery({ queryKey: ['leagues'], queryFn: fetchLeagues, staleTime: 60 * 60 * 1000 })
}

/**
 * The league to open searches in: the one picked last time, kept in localStorage. If that league has
 * ended (it's no longer in {@link useLeagues}' list), the first league of the list is used instead.
 */
export function useLeague() {
  const { data: leagues = [], isPending } = useLeagues()
  const [picked, setPicked] = useState(() => localStorage.getItem(LEAGUE_KEY) ?? '')
  const league = leagues.length > 0 && !leagues.includes(picked) ? leagues[0] : picked

  const setLeague = (value: string) => {
    localStorage.setItem(LEAGUE_KEY, value)
    setPicked(value)
  }

  return { league, setLeague, leagues, isLoading: isPending }
}
