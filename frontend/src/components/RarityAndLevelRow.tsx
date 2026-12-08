import type { FilterValue } from '../api/schemas'
import { RARITY_OPTIONS } from '../lib/tradeOptions'
import {
  formNumberInputCls,
  halfColumnsRowCls,
  labelCls,
  minMaxRowCls,
  selectCls,
  selectUserValueCls,
} from '../styles'
import { NumberInput } from './NumberInput'

interface RarityAndLevelRowProps {
  /** The trade site's rarity id, e.g. `unique`; `''` is any rarity. */
  rarity: string
  onRarityChange: (rarity: string) => void
  /** The Item Level filter's min and max; `null` is no limit. */
  itemLevel: FilterValue
  onItemLevelChange: (itemLevel: FilterValue) => void
}

/** The item rarity on the left half of the row and the Item Level's min and max on the right, as on the trade site. */
export function RarityAndLevelRow({
  rarity,
  onRarityChange,
  itemLevel,
  onItemLevelChange,
}: RarityAndLevelRowProps) {
  return (
    <div className={halfColumnsRowCls}>
      <label className={labelCls}>
        Item rarity
        {/* Gold once a rarity is picked; "Any" stays plain, as in the category select. */}
        <select
          className={rarity !== '' ? selectUserValueCls : selectCls}
          value={rarity}
          onChange={(e) => onRarityChange(e.target.value)}
        >
          {RARITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className={labelCls} role="group" aria-label="Item level">
        Item level
        <div className={minMaxRowCls}>
          <NumberInput
            label="Min"
            value={itemLevel.min}
            onChange={(min) => onItemLevelChange({ ...itemLevel, min })}
            className={formNumberInputCls}
          />
          <NumberInput
            label="Max"
            value={itemLevel.max}
            onChange={(max) => onItemLevelChange({ ...itemLevel, max })}
            className={formNumberInputCls}
          />
        </div>
      </div>
    </div>
  )
}
