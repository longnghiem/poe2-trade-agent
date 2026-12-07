import { type ReactNode, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { useLeagues } from '../hooks/useLeagues'
import { LeagueContext } from './LeagueContext'

/** Key under which the last picked league is kept in localStorage. */
const LEAGUE_KEY = 'poe2.league'

/**
 * Keeps the league that searches open in and shares it through {@link LeagueContext}: the one picked
 * last time, from localStorage. If that league has ended (it's no longer in the list), the first
 * league of the list is used instead.
 */
export function LeagueProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  // The leagues are only for logged-in users.
  const { data: leagues = [], isPending } = useLeagues(isLoggedIn)
  const [picked, setPicked] = useState(() => localStorage.getItem(LEAGUE_KEY) ?? '')
  const league = leagues.length > 0 && !leagues.includes(picked) ? leagues[0] : picked

  const setLeague = (value: string) => {
    localStorage.setItem(LEAGUE_KEY, value)
    setPicked(value)
  }

  return (
    <LeagueContext value={{ league, setLeague, leagues, isLoading: isLoggedIn && isPending }}>
      {children}
    </LeagueContext>
  )
}
