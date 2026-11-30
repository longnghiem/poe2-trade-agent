import type { FilterValue } from '../api/schemas'
import { useHiddenSection } from '../hooks/useHiddenSection'
import type { ItemFilterGroupOption } from '../lib/tradeOptions'
import {
  filterLabelCls,
  folderCountCls,
  folderToggleCls,
  filterListCls,
  filterRowCls,
  sectionTitleCls,
  statGroupCls,
} from '../styles'
import { NumberInput } from './NumberInput'

interface ItemFilterGroupProps {
  group: ItemFilterGroupOption
  /** The group's filter values by filter id; a filter that isn't in it has none. */
  values: Record<string, FilterValue>
  onChange: (values: Record<string, FilterValue>) => void
}

const NO_VALUE: FilterValue = { min: null, max: null }

/**
 * One group of the trade site's item filters, e.g. Requirements: a row per filter, with its min and max
 * boxes. Clicking its title hides the rows (remembered); their values are kept and still used.
 */
export function ItemFilterGroup({ group, values, onChange }: ItemFilterGroupProps) {
  const [isHidden, toggle] = useHiddenSection(group.id)
  // Shown next to the title while the rows are hidden.
  const setCount = group.filters.filter((filter) => {
    const value = values[filter.id]
    return value && (value.min !== null || value.max !== null)
  }).length

  return (
    <fieldset className={statGroupCls}>
      <legend className={sectionTitleCls}>
        <button
          type="button"
          className={folderToggleCls}
          aria-expanded={!isHidden}
          onClick={toggle}
        >
          <span aria-hidden="true">{isHidden ? '▸' : '▾'}</span>
          {group.title}
          {isHidden && setCount > 0 && <span className={folderCountCls}>{setCount}</span>}
        </button>
      </legend>
      {!isHidden && (
        <ul className={filterListCls}>
          {group.filters.map((filter) => {
            const value = values[filter.id] ?? NO_VALUE
            const setValue = (changed: FilterValue) => onChange({ ...values, [filter.id]: changed })
            return (
              <li key={filter.id} className={filterRowCls}>
                <span className={filterLabelCls}>{filter.label}</span>
                <NumberInput
                  label="Min"
                  value={value.min}
                  onChange={(min) => setValue({ ...value, min })}
                />
                <NumberInput
                  label="Max"
                  value={value.max}
                  onChange={(max) => setValue({ ...value, max })}
                />
              </li>
            )
          })}
        </ul>
      )}
    </fieldset>
  )
}
