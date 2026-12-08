import { type SubmitEvent, useEffect, useRef, useState } from 'react'
import type { FilterValue, StatGroup, Template, TradeSearch } from '../api/schemas'
import { useOpenOnTrade } from '../hooks/useTradeLinks'
import {
  currencyLabel,
  hasRarityAndItemLevel,
  ITEM_LEVEL_GROUP,
  itemFilterGroupsFor,
  statGroupTypeHint,
  statGroupTypeLabel,
} from '../lib/tradeOptions'
import {
  dialogCls,
  dialogFormCls,
  dialogTitleCls,
  formActionsCls,
  hintTextCls,
  inputCls,
  itemFilterLabelCls,
  itemFilterRowCls,
  itemWideNumberInputCls,
  labelCls,
  secondaryButtonCls,
  sectionTitleCls,
  statGroupBarCls,
  statGroupBoxCls,
  statGroupHintCls,
  statGroupTitleCls,
  statRowListEndCls,
  statusErrorTextCls,
  submitButtonCls,
} from '../styles'
import { CorruptedButtons } from './CorruptedButtons'
import { FilterRow } from './FilterRow'
import { GeneralGroup } from './GeneralGroup'
import { ItemFilterGroup } from './ItemFilterGroup'
import { NumberInput } from './NumberInput'
import { RarityAndLevelRow } from './RarityAndLevelRow'

interface OpenOnTradeDialogProps {
  template: Template
  /** Called when the dialog closes: after the trade site opened, on Cancel, or on Escape. */
  onClose: () => void
}

interface OpenStatGroupProps {
  group: StatGroup
  onChange: (group: StatGroup) => void
}

/** A stat group whose numbers can be changed; its type and mods stay as the template has them. */
function OpenStatGroup({ group, onChange }: OpenStatGroupProps) {
  return (
    <div className={statGroupBoxCls}>
      <div className={statGroupBarCls}>
        <span className={statGroupTitleCls}>{statGroupTypeLabel(group.type)}</span>
        <span className={statGroupHintCls}>{statGroupTypeHint(group.type)}</span>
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
      </div>
      <ul className={statRowListEndCls}>
        {group.mod_filters.map((modFilter, index) => (
          <FilterRow
            key={modFilter.stat_id}
            modFilter={modFilter}
            showWeight={group.type === 'weight'}
            onChange={(changed) =>
              onChange({
                ...group,
                mod_filters: group.mod_filters.map((old, i) => (i === index ? changed : old)),
              })
            }
          />
        ))}
      </ul>
    </div>
  )
}

/**
 * Opens a template on the trade site in a new tab, in the league picked here. Its search text, rarity, Corrupted and
 * numbers can be changed for this one search; the saved template stays as it is.
 */
export function OpenOnTradeDialog({ template, onClose }: OpenOnTradeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Copies of the template's values; a change makes new objects, so the template itself never changes.
  const [searchText, setSearchText] = useState(template.search_text ?? '')
  const [rarity, setRarity] = useState(template.rarity ?? '')
  const [corrupted, setCorrupted] = useState(template.corrupted)
  const [statGroups, setStatGroups] = useState(template.stat_groups)
  const [itemFilters, setItemFilters] = useState(template.item_filters)
  const [maxPrice, setMaxPrice] = useState(template.max_price)
  const { openOnTrade, league, notice, error, isPending } = useOpenOnTrade()
  // Item Level is shown next to the rarity, not as a group, as in the editor.
  const itemLevel = itemFilters[ITEM_LEVEL_GROUP.id]?.ilvl ?? { min: null, max: null }
  const setItemLevel = (ilvl: FilterValue) =>
    setItemFilters((old) => ({ ...old, [ITEM_LEVEL_GROUP.id]: { ilvl } }))
  const showRarityAndLevel = hasRarityAndItemLevel(template.category ?? '')
  // Shown next to the General title while it is hidden, as in the editor.
  const generalSetCount = [
    searchText.trim() !== '',
    showRarityAndLevel && rarity !== '',
    showRarityAndLevel && (itemLevel.min !== null || itemLevel.max !== null),
    corrupted !== null,
  ].filter(Boolean).length

  // showModal() puts the dialog above the page, dims the page and keeps the focus inside the dialog.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const search: TradeSearch = {
      search_text: searchText.trim() || null,
      category: template.category,
      rarity: rarity || null,
      corrupted,
      stat_groups: statGroups,
      status_option: template.status_option,
      max_price: maxPrice,
      price_currency: template.price_currency,
      item_filters: itemFilters,
    }
    openOnTrade(search, onClose)
  }

  return (
    <dialog ref={dialogRef} className={dialogCls} onClose={onClose}>
      <form className={dialogFormCls} onSubmit={handleSubmit}>
        <h3 className={dialogTitleCls}>Open "{template.name}" on the trade site</h3>
        <p className={hintTextCls}>
          In {league || 'the league picked at the top'}. Changes here are for this search only; the
          template stays as it is.
        </p>
        <GeneralGroup setCount={generalSetCount}>
          <label className={labelCls}>
            Search text
            <input
              className={inputCls}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              maxLength={100}
              placeholder="e.g. Obliterator Bow"
            />
          </label>
          {/* Not for Waystones, as in the editor. */}
          {showRarityAndLevel && (
            <RarityAndLevelRow
              rarity={rarity}
              onRarityChange={setRarity}
              itemLevel={itemLevel}
              onItemLevelChange={setItemLevel}
            />
          )}
          <CorruptedButtons corrupted={corrupted} onChange={setCorrupted} />
        </GeneralGroup>
        {statGroups.length > 0 && <h4 className={sectionTitleCls}>Stat filters</h4>}
        {/* Groups have no id; the position is their key. */}
        {statGroups.map((group, index) => (
          <OpenStatGroup
            key={index}
            group={group}
            onChange={(changed) =>
              setStatGroups((groups) => groups.map((old, i) => (i === index ? changed : old)))
            }
          />
        ))}
        {itemFilterGroupsFor(template.category ?? '').map((group) => (
          <ItemFilterGroup
            key={group.id}
            group={group}
            values={itemFilters[group.id] ?? {}}
            onChange={(values) => setItemFilters((old) => ({ ...old, [group.id]: values }))}
          />
        ))}
        {/* Like an item filter row, with one box under the MIN and MAX columns. */}
        <div className={itemFilterRowCls}>
          <span className={itemFilterLabelCls}>
            Max price ({currencyLabel(template.price_currency)})
          </span>
          <NumberInput
            label="Max price"
            value={maxPrice}
            onChange={setMaxPrice}
            className={itemWideNumberInputCls}
          />
        </div>
        {notice && <p className={statusErrorTextCls}>{notice}</p>}
        {error && <p className={statusErrorTextCls}>{error.message}</p>}
        <div className={formActionsCls}>
          <button className={submitButtonCls} type="submit" disabled={isPending}>
            Open on trade site
          </button>
          <button className={secondaryButtonCls} type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  )
}
