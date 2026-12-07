import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import type { Mod } from '../api/schemas'
import { MIN_MOD_QUERY_LENGTH, useModSearch } from '../hooks/useMods'
import { sourceLabel } from '../lib/tradeOptions'
import {
  addStatFilterCls,
  modDropdownCls,
  modDropdownMessageCls,
  modPickerCls,
  modResultActiveCls,
  modResultButtonCls,
  modResultListCls,
  modSourceHeadingCls,
  mutedTextCls,
  statusErrorTextCls,
} from '../styles'

interface ModPickerProps {
  /** The mods already in the group; they're listed, but can't be added again. */
  addedStatIds: string[]
  onAdd: (mod: Mod) => void
}

/**
 * A search box for mods, shown as the trade site's "+ Add Stat Filter" bar. Clicking a result adds it to the group;
 * so does Enter on the result that the up and down arrow keys moved to. The text stays, to add similar mods;
 * Escape empties it. A click outside the picker closes the results, and a click in the box opens them again.
 */
export function ModPicker({ addedStatIds, onAdd }: ModPickerProps) {
  const [query, setQuery] = useState('')
  // The highlighted result, or -1 for none.
  const [activeIndex, setActiveIndex] = useState(-1)
  const { data: mods, error } = useModSearch(query)
  // False after a click outside the picker; the text stays, and the results show again on a click in the box.
  const [isOpen, setIsOpen] = useState(true)
  const pickerRef = useRef<HTMLDivElement>(null)
  const isSearching = isOpen && query.trim().length >= MIN_MOD_QUERY_LENGTH
  const shownMods = isSearching && mods ? mods : []
  const listId = useId()
  const resultId = (index: number) => `${listId}-${index}`

  // Listens to the whole page while the results are open; a press anywhere outside the picker closes them.
  useEffect(() => {
    if (!isOpen) return
    const closeOnOutsideClick = (e: MouseEvent) => {
      if (e.target instanceof Node && !pickerRef.current?.contains(e.target)) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [isOpen])

  const canAdd = (mod: Mod) => !addedStatIds.includes(mod.id)

  /** Moves the highlight to the next result that can be added, going down (1) or up (-1); stays put at the end. */
  const moveHighlight = (step: 1 | -1) => {
    for (let i = activeIndex + step; i >= 0 && i < shownMods.length; i += step) {
      if (canAdd(shownMods[i])) {
        setActiveIndex(i)
        // Scrolls the list just enough to show the highlighted result.
        document.getElementById(resultId(i))?.scrollIntoView({ block: 'nearest' })
        return
      }
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // The arrow keys would otherwise move the text cursor.
      e.preventDefault()
      moveHighlight(e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === 'Enter') {
      // Enter in this box would otherwise submit the whole template form.
      e.preventDefault()
      const mod = shownMods[activeIndex]
      if (mod && canAdd(mod)) onAdd(mod)
    } else if (e.key === 'Escape') {
      // Empties the box, which closes the result list.
      setQuery('')
      setActiveIndex(-1)
    }
  }

  return (
    <div className={modPickerCls} ref={pickerRef}>
      <input
        className={addStatFilterCls}
        aria-label="Add a mod"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setIsOpen(true)
          // New text brings new results, so the old highlight means nothing.
          setActiveIndex(-1)
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsOpen(true)}
        placeholder="+ Add stat filter"
      />
      {isSearching && (error || mods) && (
        <div className={modDropdownCls}>
          {error && (
            <p className={`${modDropdownMessageCls} ${statusErrorTextCls}`}>{error.message}</p>
          )}
          {mods?.length === 0 && (
            <p className={`${modDropdownMessageCls} ${mutedTextCls}`}>No mods found.</p>
          )}
          {shownMods.length > 0 && (
            <ul className={modResultListCls}>
              {shownMods.map((mod, index) => (
                <li key={mod.id}>
                  {/* The results come grouped by source; a heading starts each group, like on the trade site. */}
                  {(index === 0 || shownMods[index - 1].source !== mod.source) && (
                    <p className={modSourceHeadingCls}>{sourceLabel(mod.source)}</p>
                  )}
                  <button
                    id={resultId(index)}
                    className={`${modResultButtonCls} ${index === activeIndex ? modResultActiveCls : ''}`}
                    type="button"
                    disabled={!canAdd(mod)}
                    // onMouseMove, not onMouseEnter: scrolling the list under a still mouse shouldn't move the highlight.
                    onMouseMove={() => canAdd(mod) && setActiveIndex(index)}
                    onClick={() => onAdd(mod)}
                  >
                    {mod.text}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
