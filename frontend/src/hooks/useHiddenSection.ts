import { useState } from 'react'
import { z } from 'zod'
import { createLogger } from '../lib/logger'

/** Key under which the hidden form sections are kept in localStorage, e.g. `["tags","req_filters"]`. */
const HIDDEN_SECTIONS_KEY = 'poe2.hiddenSections'
const hiddenSectionsSchema = z.array(z.string())
const logger = createLogger('sections')

/** The sections hidden last time; none if nothing (readable) is stored. */
function loadHiddenSections(): Set<string> {
  const stored = localStorage.getItem(HIDDEN_SECTIONS_KEY)
  if (stored === null) return new Set()
  try {
    return new Set(hiddenSectionsSchema.parse(JSON.parse(stored)))
  } catch (error) {
    logger.warn('Ignoring the hidden sections stored in localStorage', error)
    return new Set()
  }
}

/**
 * Whether the form section `id` (e.g. `tags` or an item filter group's id) is hidden, and a function
 * that hides or shows it. The choice is remembered in localStorage.
 */
export function useHiddenSection(id: string) {
  const [isHidden, setIsHidden] = useState(() => loadHiddenSections().has(id))

  const toggle = () => {
    // Read again: another section may have changed the stored list since this one loaded it.
    const hidden = loadHiddenSections()
    if (isHidden) hidden.delete(id)
    else hidden.add(id)
    localStorage.setItem(HIDDEN_SECTIONS_KEY, JSON.stringify([...hidden]))
    setIsHidden(!isHidden)
  }

  return [isHidden, toggle] as const
}
