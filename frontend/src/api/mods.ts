import { z } from 'zod'
import { apiFetch } from './client'
import { type Mod, modSchema } from './schemas'

/** Calls `GET /mods?q=`: up to 50 mods whose text has every word of `query`, grouped by source. */
export function searchMods(query: string): Promise<Mod[]> {
  return apiFetch(`/mods?q=${encodeURIComponent(query)}`, z.array(modSchema))
}
