import { apiFetch } from './client'
import { leaguesSchema } from './schemas'

/** Calls `GET /leagues`: the current league names, e.g. "Runes of Aldur"; empty if poe.ninja couldn't be reached. */
export function fetchLeagues(): Promise<string[]> {
  return apiFetch('/leagues', leaguesSchema)
}
