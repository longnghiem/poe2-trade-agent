import { type SubmitEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { type StatGroup, type TradeSearch, tradeSearchSchema } from '../api/schemas'
import type { TemplateIn } from '../api/templates'
import {
  CATEGORY_OPTIONS,
  CURRENCY_OPTIONS,
  itemFilterGroupsFor,
  STATUS_OPTIONS,
} from '../lib/tradeOptions'
import {
  checkboxLabelCls,
  formActionsCls,
  formRowCls,
  hintTextCls,
  inputCls,
  labelCls,
  secondaryButtonCls,
  selectCls,
  sectionTitleCls,
  statGroupListCls,
  statusErrorTextCls,
  submitButtonCls,
  templateColumnsCls,
  templateFieldsCls,
  templateFooterCls,
  templateFormCls,
} from '../styles'
import { ImportTradeUrl } from './ImportTradeUrl'
import { ItemFilterGroup } from './ItemFilterGroup'
import { StatGroupEditor } from './StatGroupEditor'

interface TemplateFormProps {
  /** The values the form starts with; a later change doesn't reach the form. */
  initialValues: TemplateIn
  onSubmit: (data: TemplateIn) => void
  isPending: boolean
  error: Error | null
}

/** The group a template without groups starts with, so a mod can be added right away. */
const EMPTY_STAT_GROUP: StatGroup = { type: 'and', min: null, max: null, mod_filters: [] }

/** The groups the form shows: a template without groups gets one empty group. */
function groupsOrEmpty(statGroups: StatGroup[]): StatGroup[] {
  return statGroups.length > 0 ? statGroups : [EMPTY_STAT_GROUP]
}

/** Splits "leveling, boots" into `['leveling', 'boots']`: no spaces around a tag, no empty or repeated tags. */
function parseTags(text: string): string[] {
  const tags = text.split(',').map((tag) => tag.trim())
  return [...new Set(tags.filter((tag) => tag !== ''))]
}

/**
 * The form for a template: the {@link ImportTradeUrl} box on top; its name, folder, tags, search settings and
 * {@link ItemFilterGroup}s on the left; its stat groups on the right; and the public checkbox and buttons below both.
 */
export function TemplateForm({ initialValues, onSubmit, isPending, error }: TemplateFormProps) {
  const [name, setName] = useState(initialValues.name)
  const [folder, setFolder] = useState(initialValues.folder ?? '')
  const [tagsText, setTagsText] = useState(initialValues.tags.join(', '))
  const [category, setCategory] = useState(initialValues.category ?? '')
  const [statusOption, setStatusOption] = useState(initialValues.status_option)
  const [maxPrice, setMaxPrice] = useState(initialValues.max_price?.toString() ?? '')
  const [priceCurrency, setPriceCurrency] = useState(initialValues.price_currency ?? '')
  const [itemFilters, setItemFilters] = useState(initialValues.item_filters)
  const [isPublic, setIsPublic] = useState(initialValues.is_public)
  const [statGroups, setStatGroups] = useState(groupsOrEmpty(initialValues.stat_groups))
  // Armour values only for armour, DPS only for weapons. A hidden filter keeps its value, in case the category changes back.
  const shownFilterGroups = itemFilterGroupsFor(category)

  /** Fills the search fields from a pasted link; the name, folder, tags and Public stay as they are. */
  const applySearch = (search: TradeSearch) => {
    setCategory(search.category ?? '')
    setStatusOption(search.status_option)
    setMaxPrice(search.max_price?.toString() ?? '')
    setPriceCurrency(search.price_currency ?? '')
    setItemFilters(search.item_filters)
    setStatGroups(groupsOrEmpty(search.stat_groups))
  }

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Empty fields are sent as null, which the backend reads as "not set".
    onSubmit({
      name: name.trim(),
      folder: folder.trim() || null,
      tags: parseTags(tagsText),
      category: category || null,
      // A group without mods doesn't filter anything, so it isn't saved.
      stat_groups: statGroups.filter((group) => group.mod_filters.length > 0),
      status_option: statusOption,
      max_price: maxPrice === '' ? null : Number(maxPrice),
      price_currency: priceCurrency || null,
      // Only the shown filters: a hidden one, e.g. armour on a ring, would still filter the search.
      item_filters: Object.fromEntries(
        shownFilterGroups.map((group) => [
          group.id,
          Object.fromEntries(
            group.filters.flatMap((filter) => {
              const value = itemFilters[group.id]?.[filter.id]
              return value ? [[filter.id, value]] : []
            }),
          ),
        ]),
      ),
      is_public: isPublic,
      // Not in the form: the star on My templates sets it, and saving keeps it.
      is_favorite: initialValues.is_favorite,
    })
  }

  return (
    <form className={templateFormCls} onSubmit={handleSubmit}>
      <ImportTradeUrl onImported={applySearch} />
      <div className={templateColumnsCls}>
        <div className={templateFieldsCls}>
          <label className={labelCls}>
            Name
            <input
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
            />
          </label>
          <label className={labelCls}>
            Folder
            <input
              className={inputCls}
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              maxLength={50}
              placeholder="e.g. Boots"
            />
          </label>
          <label className={labelCls}>
            Tags
            <input
              className={inputCls}
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="e.g. leveling, cheap"
            />
            <span className={hintTextCls}>Separate tags with commas.</span>
          </label>
          <label className={labelCls}>
            Item category
            <select
              className={selectCls}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {/* Right below the category, which decides whether the Equipment filters show. */}
          {shownFilterGroups.map((group) => (
            <ItemFilterGroup
              key={group.id}
              group={group}
              values={itemFilters[group.id] ?? {}}
              onChange={(values) => setItemFilters((old) => ({ ...old, [group.id]: values }))}
            />
          ))}
          <label className={labelCls}>
            Listing status
            <select
              className={selectCls}
              value={statusOption}
              onChange={(e) =>
                setStatusOption(tradeSearchSchema.shape.status_option.parse(e.target.value))
              }
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <div className={formRowCls}>
            <label className={labelCls}>
              Max price
              <input
                className={inputCls}
                type="number"
                min={0}
                step="any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </label>
            <label className={labelCls}>
              Currency
              <select
                className={selectCls}
                value={priceCurrency}
                onChange={(e) => setPriceCurrency(e.target.value)}
              >
                {CURRENCY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <fieldset className={statGroupListCls}>
          <legend className={sectionTitleCls}>Stat filters</legend>
          {/* Groups have no id; the position is their key. */}
          {statGroups.map((group, index) => (
            <StatGroupEditor
              key={index}
              group={group}
              onChange={(changed) =>
                setStatGroups((groups) => groups.map((old, i) => (i === index ? changed : old)))
              }
              onRemove={() => setStatGroups((groups) => groups.filter((_, i) => i !== index))}
            />
          ))}
          <button
            className={`${secondaryButtonCls} self-start`}
            type="button"
            onClick={() => setStatGroups((groups) => [...groups, EMPTY_STAT_GROUP])}
          >
            Add stat group
          </button>
        </fieldset>
      </div>
      <div className={templateFooterCls}>
        <label className={checkboxLabelCls}>
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          Public
        </label>
        <p className={hintTextCls}>Everyone using the app can see and copy public templates.</p>
        {error && <p className={statusErrorTextCls}>{error.message}</p>}
        <div className={formActionsCls}>
          <button className={submitButtonCls} type="submit" disabled={isPending}>
            Save
          </button>
          <Link className={secondaryButtonCls} to="/">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  )
}
