import type { FilterValue } from '../api/schemas'
import type { ItemFilterGroupOption } from '../lib/tradeOptions'
import {
  filterLabelCls,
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

/** One group of the trade site's item filters, e.g. Requirements: a row per filter, with its min and max boxes. */
export function ItemFilterGroup({ group, values, onChange }: ItemFilterGroupProps) {
  return (
    <fieldset className={statGroupCls}>
      <legend className={sectionTitleCls}>{group.title}</legend>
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
    </fieldset>
  )
}
