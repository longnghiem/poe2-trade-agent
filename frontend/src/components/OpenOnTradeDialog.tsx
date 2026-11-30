import { type SubmitEvent, useEffect, useRef, useState } from 'react'
import type { StatGroup, Template, TradeSearch } from '../api/schemas'
import { useLeague } from '../hooks/useLeagues'
import { useBuildTradeLink } from '../hooks/useTradeLinks'
import { currencyLabel, itemFilterGroupsFor, statGroupTypeLabel } from '../lib/tradeOptions'
import {
  dialogCls,
  dialogFormCls,
  dialogTitleCls,
  filterLabelCls,
  filterListCls,
  filterRowCls,
  formActionsCls,
  hintTextCls,
  secondaryButtonCls,
  sectionTitleCls,
  statGroupCls,
  statGroupHeaderCls,
  statGroupTitleCls,
  statusErrorTextCls,
  submitButtonCls,
} from '../styles'
import { FilterRow } from './FilterRow'
import { ItemFilterGroup } from './ItemFilterGroup'
import { LeagueField } from './LeagueField'
import { NumberInput } from './NumberInput'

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
    <div className={statGroupCls}>
      <div className={statGroupHeaderCls}>
        <span className={statGroupTitleCls}>{statGroupTypeLabel(group.type)}</span>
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
      <ul className={filterListCls}>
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
 * Opens a template on the trade site in a new tab, in the league picked here. Its numbers can be changed
 * for this one search; the saved template stays as it is.
 */
export function OpenOnTradeDialog({ template, onClose }: OpenOnTradeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { league, setLeague, leagues, isLoading } = useLeague()
  // Copies of the template's numbers; a change makes new objects, so the template itself never changes.
  const [statGroups, setStatGroups] = useState(template.stat_groups)
  const [itemFilters, setItemFilters] = useState(template.item_filters)
  const [maxPrice, setMaxPrice] = useState(template.max_price)
  const [isTabBlocked, setIsTabBlocked] = useState(false)
  const tradeLinkMutation = useBuildTradeLink()

  // showModal() puts the dialog above the page, dims the page and keeps the focus inside the dialog.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    // The tab opens now, during the click: a tab opened later, when the link has arrived, is blocked as a pop-up.
    const tab = window.open('', '_blank')
    if (!tab) {
      setIsTabBlocked(true)
      return
    }
    // The trade site can't reach back to this page through window.opener.
    tab.opener = null
    const search: TradeSearch = {
      category: template.category,
      stat_groups: statGroups,
      status_option: template.status_option,
      max_price: maxPrice,
      price_currency: template.price_currency,
      item_filters: itemFilters,
    }
    tradeLinkMutation.mutate(
      { league: league.trim(), search },
      {
        onSuccess: ({ url }) => {
          tab.location.href = url
          onClose()
        },
        onError: () => tab.close(),
      },
    )
  }

  return (
    <dialog ref={dialogRef} className={dialogCls} onClose={onClose}>
      <form className={dialogFormCls} onSubmit={handleSubmit}>
        <h3 className={dialogTitleCls}>Open "{template.name}" on the trade site</h3>
        <p className={hintTextCls}>
          Changes here are for this search only; the template stays as it is.
        </p>
        <LeagueField league={league} leagues={leagues} isLoading={isLoading} onChange={setLeague} />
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
        <div className={filterRowCls}>
          <span className={filterLabelCls}>
            Max price ({currencyLabel(template.price_currency)})
          </span>
          <NumberInput label="Max price" value={maxPrice} onChange={setMaxPrice} />
        </div>
        {isTabBlocked && (
          <p className={statusErrorTextCls}>
            Your browser blocked the new tab. Allow pop-ups for this site, then try again.
          </p>
        )}
        {tradeLinkMutation.error && (
          <p className={statusErrorTextCls}>{tradeLinkMutation.error.message}</p>
        )}
        <div className={formActionsCls}>
          <button
            className={submitButtonCls}
            type="submit"
            disabled={league.trim() === '' || tradeLinkMutation.isPending}
          >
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
