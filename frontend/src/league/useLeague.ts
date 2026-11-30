import { useContext } from 'react'
import { LeagueContext, type LeagueContextType } from './LeagueContext'

/** The league from {@link LeagueContext}. Throws when used outside its provider. */
export function useLeague(): LeagueContextType {
  const value = useContext(LeagueContext)
  if (value === null) {
    throw new Error('useLeague must be used inside LeagueProvider')
  }
  return value
}
