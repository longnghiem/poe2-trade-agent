import { useState } from 'react'
import { createLogger } from '../lib/logger'

/** How many cards stand side by side on My templates and in the Library. */
export type CardColumns = 1 | 2

/** Key under which the choice is kept in localStorage, shared by both pages. */
const CARD_COLUMNS_KEY = 'poe2.cardColumns'
const logger = createLogger('cardColumns')

/** The choice made last time; two columns if nothing (readable) is stored. */
function loadCardColumns(): CardColumns {
  const stored = localStorage.getItem(CARD_COLUMNS_KEY)
  if (stored === null || stored === '2') return 2
  if (stored === '1') return 1
  logger.warn('Ignoring the card columns stored in localStorage', stored)
  return 2
}

/** One or two columns of cards, and a function that changes it; the choice is remembered in localStorage. */
export function useCardColumns() {
  const [columns, setColumnsState] = useState(loadCardColumns)

  const setColumns = (newColumns: CardColumns) => {
    localStorage.setItem(CARD_COLUMNS_KEY, String(newColumns))
    setColumnsState(newColumns)
  }

  return { columns, setColumns }
}
