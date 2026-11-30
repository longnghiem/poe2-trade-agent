import type { ModFilter } from '../api/schemas'
import { sourceLabel } from '../lib/tradeOptions'
import {
  cellSpacerCls,
  filterLabelCls,
  filterRowCls,
  filterSourceCls,
  removeButtonCls,
} from '../styles'
import { NumberInput } from './NumberInput'

interface FilterRowProps {
  modFilter: ModFilter
  /** Shows the weight box; only a Weighted Sum group uses weights. */
  showWeight: boolean
  onChange: (modFilter: ModFilter) => void
  /** Without it, the row has no remove button. */
  onRemove?: () => void
}

/** One mod in a stat group, as a row like on the trade site: its text and source, then the weight, min and max boxes and a remove button. */
export function FilterRow({ modFilter, showWeight, onChange, onRemove }: FilterRowProps) {
  // The source is the start of the id, e.g. "pseudo" in "pseudo.pseudo_total_life".
  const source = modFilter.stat_id.split('.')[0]
  // A mod without "#" in its text, such as "Allocates Blood Rush", has no number to compare.
  const hasValue = modFilter.label.includes('#')

  return (
    <li className={filterRowCls}>
      <span className={filterLabelCls}>
        {modFilter.label}
        <span className={filterSourceCls}>{sourceLabel(source)}</span>
      </span>
      {showWeight && (
        <NumberInput
          label="Weight"
          value={modFilter.weight}
          onChange={(weight) => onChange({ ...modFilter, weight })}
        />
      )}
      {hasValue ? (
        <>
          <NumberInput
            label="Min"
            value={modFilter.min}
            onChange={(min) => onChange({ ...modFilter, min })}
          />
          <NumberInput
            label="Max"
            value={modFilter.max}
            onChange={(max) => onChange({ ...modFilter, max })}
          />
        </>
      ) : (
        // Empty cells keep the remove button in its column.
        <>
          <span className={cellSpacerCls} />
          <span className={cellSpacerCls} />
        </>
      )}
      {onRemove && (
        <button
          className={removeButtonCls}
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${modFilter.label}`}
        >
          ✖
        </button>
      )}
    </li>
  )
}
