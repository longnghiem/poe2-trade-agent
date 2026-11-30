import { type Mod, type ModFilter, type StatGroup, statGroupSchema } from '../api/schemas'
import { STAT_GROUP_TYPE_OPTIONS } from '../lib/tradeOptions'
import {
  filterListCls,
  removeButtonCls,
  statGroupCls,
  statGroupHeaderCls,
  statGroupTypeCls,
} from '../styles'
import { FilterRow } from './FilterRow'
import { ModPicker } from './ModPicker'
import { NumberInput } from './NumberInput'

interface StatGroupEditorProps {
  group: StatGroup
  onChange: (group: StatGroup) => void
  onRemove: () => void
}

/** One stat group, laid out like on the trade site: a header with its type, min and max (not for And), then its mods and the {@link ModPicker}. */
export function StatGroupEditor({ group, onChange, onRemove }: StatGroupEditorProps) {
  const isWeighted = group.type === 'weight'

  const changeType = (type: StatGroup['type']) => {
    onChange({
      ...group,
      type,
      // An And group has no min or max, and only a Weighted Sum group uses weights (1 if not set).
      min: type === 'and' ? null : group.min,
      max: type === 'and' ? null : group.max,
      mod_filters: group.mod_filters.map((modFilter) => ({
        ...modFilter,
        weight: type === 'weight' ? (modFilter.weight ?? 1) : null,
      })),
    })
  }

  const setModFilters = (modFilters: ModFilter[]) => onChange({ ...group, mod_filters: modFilters })

  const addMod = (mod: Mod) =>
    setModFilters([
      ...group.mod_filters,
      { stat_id: mod.id, label: mod.text, min: null, max: null, weight: isWeighted ? 1 : null },
    ])

  return (
    <div className={statGroupCls}>
      <div className={statGroupHeaderCls}>
        <select
          className={statGroupTypeCls}
          aria-label="Group type"
          value={group.type}
          onChange={(e) => changeType(statGroupSchema.shape.type.parse(e.target.value))}
        >
          {STAT_GROUP_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {group.type !== 'and' && (
          <>
            <NumberInput
              label="Min"
              value={group.min}
              onChange={(min) => onChange({ ...group, min })}
            />
            <NumberInput
              label="Max"
              value={group.max}
              onChange={(max) => onChange({ ...group, max })}
            />
          </>
        )}
        <button
          className={removeButtonCls}
          type="button"
          onClick={onRemove}
          aria-label="Remove group"
        >
          ✖
        </button>
      </div>
      {group.mod_filters.length > 0 && (
        <ul className={filterListCls}>
          {group.mod_filters.map((modFilter, index) => (
            <FilterRow
              key={modFilter.stat_id}
              modFilter={modFilter}
              showWeight={isWeighted}
              onChange={(changed) =>
                setModFilters(group.mod_filters.map((old, i) => (i === index ? changed : old)))
              }
              onRemove={() => setModFilters(group.mod_filters.filter((_, i) => i !== index))}
            />
          ))}
        </ul>
      )}
      <ModPicker
        addedStatIds={group.mod_filters.map((modFilter) => modFilter.stat_id)}
        onAdd={addMod}
      />
    </div>
  )
}
