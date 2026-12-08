import type { ReactNode } from 'react'
import { useHiddenSection } from '../hooks/useHiddenSection'
import { folderCountCls, generalGroupCls, itemGroupHeaderCls, itemGroupToggleCls } from '../styles'

/** The id {@link useHiddenSection} remembers the General group under; the editor and the dialog share it. */
const GENERAL_SECTION_ID = 'general'

interface GeneralGroupProps {
  /** How many of the group's fields are set; shown next to the title while the group is hidden. */
  setCount: number
  /** The group's fields, e.g. the search text box. */
  children: ReactNode
}

/**
 * The General group of a search: the search text, rarity, item level, Corrupted and, in the editor, the item category.
 * Clicking its title hides the fields (remembered), like the item filter groups; their values are kept and still used.
 */
export function GeneralGroup({ setCount, children }: GeneralGroupProps) {
  const [isHidden, toggle] = useHiddenSection(GENERAL_SECTION_ID)

  return (
    <section className={generalGroupCls}>
      <div className={itemGroupHeaderCls}>
        <button
          type="button"
          className={itemGroupToggleCls}
          aria-expanded={!isHidden}
          onClick={toggle}
        >
          <span aria-hidden="true">{isHidden ? '▸' : '▾'}</span>
          General
          {isHidden && setCount > 0 && <span className={folderCountCls}>{setCount}</span>}
        </button>
      </div>
      {!isHidden && children}
    </section>
  )
}
