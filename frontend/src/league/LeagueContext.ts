import { createContext } from 'react'

/** The league that searches open in, and the list it's picked from. */
export interface LeagueContextType {
  /** The picked league; `''` while none is known (the list couldn't be loaded and nothing was typed). */
  league: string
  setLeague: (league: string) => void
  /** The current leagues, the challenge league first; empty if they couldn't be loaded. */
  leagues: string[]
  isLoading: boolean
}

/** The shared league; `null` outside its provider. */
export const LeagueContext = createContext<LeagueContextType | null>(null)
