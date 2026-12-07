import { type SubmitEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { type FilterValue, type StatGroup, type TradeSearch } from '../api/schemas'
import type { TemplateIn } from '../api/templates'
import { useTemplates } from '../hooks/useTemplates'
import { saveLastFolder } from '../lib/lastFolder'
import {
  CATEGORY_OPTIONS,
  CURRENCY_OPTIONS,
  hasRarityAndItemLevel,
  ITEM_LEVEL_GROUP,
  itemFilterGroupsFor,
  RARITY_OPTIONS,
  STATUS_OPTIONS,
} from '../lib/tradeOptions'
import {
  addStatGroupCls,
  bottomBarCls,
  bottomBarHintCls,
  breadcrumbCls,
  breadcrumbLinkCls,
  editorColumnsCls,
  editorHeaderCls,
  editorSectionCls,
  editorTitleBlockCls,
  formNumberInputCls,
  halfColumnsRowCls,
  inputCls,
  labelCls,
  minMaxRowCls,
  pageHeaderTitleCls,
  priceRowCls,
  publicCheckboxCls,
  secondaryButtonCls,
  sectionHeadingCls,
  segmentActiveCls,
  segmentCls,
  segmentGroupCls,
  selectCls,
  statGroupListCls,
  statusErrorTextCls,
  submitButtonCls,
  templateFormCls,
  unsavedTextCls,
} from '../styles'
import { ImportTradeUrl } from './ImportTradeUrl'
import { ItemFilterGroup } from './ItemFilterGroup'
import { NumberInput } from './NumberInput'
import { StatGroupEditor } from './StatGroupEditor'
import { TagInput } from './TagInput'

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

/** The value of the "+ New folder…" option; not a folder name. */
const NEW_FOLDER = '+new'

/** The texts without repeats, sorted by name. */
function uniqueSorted(texts: string[]): string[] {
  return [...new Set(texts)].sort((a, b) => a.localeCompare(b))
}

/**
 * The form for a template: a header with the breadcrumb, the name as title and the {@link ImportTradeUrl} box; on the
 * left the template's name, folder and {@link TagInput}, the item category, the {@link ItemFilterGroup}s, and the
 * listing status and price; on the right its stat groups; and a bar at the bottom of the window with Public,
 * "Unsaved changes" and the buttons.
 */
export function TemplateForm({ initialValues, onSubmit, isPending, error }: TemplateFormProps) {
  const [name, setName] = useState(initialValues.name)
  const [folder, setFolder] = useState(initialValues.folder ?? '')
  // True after picking "+ New folder…": the folder name is typed in a text box.
  const [isNewFolder, setIsNewFolder] = useState(false)
  const [tags, setTags] = useState(initialValues.tags)
  const [searchText, setSearchText] = useState(initialValues.search_text ?? '')
  const [category, setCategory] = useState(initialValues.category ?? '')
  const [rarity, setRarity] = useState(initialValues.rarity ?? '')
  const [statusOption, setStatusOption] = useState(initialValues.status_option)
  const [maxPrice, setMaxPrice] = useState(initialValues.max_price?.toString() ?? '')
  const [priceCurrency, setPriceCurrency] = useState(initialValues.price_currency ?? '')
  const [itemFilters, setItemFilters] = useState(initialValues.item_filters)
  const [isPublic, setIsPublic] = useState(initialValues.is_public)
  const [statGroups, setStatGroups] = useState(groupsOrEmpty(initialValues.stat_groups))
  // Your folders and tags, to pick from.
  const { data: templates = [] } = useTemplates()
  const existingFolders = uniqueSorted(templates.flatMap((t) => (t.folder ? [t.folder] : [])))
  const tagSuggestions = uniqueSorted(templates.flatMap((t) => t.tags))
  // A folder that isn't one of yours yet, e.g. remembered from a template since deleted, is shown in the text box.
  const showFolderInput = isNewFolder || (folder !== '' && !existingFolders.includes(folder))

  // Armour values only for armour, DPS only for weapons. A hidden filter keeps its value, in case the category changes back.
  const shownFilterGroups = itemFilterGroupsFor(category)
  // Not for Waystones. Like a hidden filter, they keep their values in case the category changes back.
  const showRarityAndLevel = hasRarityAndItemLevel(category)
  // Item Level is shown next to the rarity, not as a group.
  const itemLevel = itemFilters[ITEM_LEVEL_GROUP.id]?.ilvl ?? { min: null, max: null }
  const setItemLevel = (ilvl: FilterValue) =>
    setItemFilters((old) => ({ ...old, [ITEM_LEVEL_GROUP.id]: { ilvl } }))

  /** Fills the search fields from a pasted link; the name, folder, tags and Public stay as they are. */
  const applySearch = (search: TradeSearch) => {
    setSearchText(search.search_text ?? '')
    setCategory(search.category ?? '')
    setRarity(search.rarity ?? '')
    setStatusOption(search.status_option)
    setMaxPrice(search.max_price?.toString() ?? '')
    setPriceCurrency(search.price_currency ?? '')
    setItemFilters(search.item_filters)
    setStatGroups(groupsOrEmpty(search.stat_groups))
  }

  /** What Save sends: the form's values, with empty fields as null, which the backend reads as "not set". */
  const toTemplateIn = (): TemplateIn => ({
    name: name.trim(),
    folder: folder.trim() || null,
    tags,
    search_text: searchText.trim() || null,
    category: category || null,
    rarity: (showRarityAndLevel && rarity) || null,
    // A group without mods doesn't filter anything, so it isn't saved.
    stat_groups: statGroups.filter((group) => group.mod_filters.length > 0),
    status_option: statusOption,
    max_price: maxPrice === '' ? null : Number(maxPrice),
    price_currency: priceCurrency || null,
    // Only the shown filters: a hidden one, e.g. armour on a ring, would still filter the search. Emptied boxes
    // aren't sent either, so clearing a number you typed counts as no change.
    item_filters: Object.fromEntries(
      [...(showRarityAndLevel ? [ITEM_LEVEL_GROUP] : []), ...shownFilterGroups].map((group) => [
        group.id,
        Object.fromEntries(
          group.filters.flatMap((filter) => {
            const value = itemFilters[group.id]?.[filter.id]
            return value && (value.min !== null || value.max !== null) ? [[filter.id, value]] : []
          }),
        ),
      ]),
    ),
    is_public: isPublic,
    // Not in the form: the star on My templates sets it, and saving keeps it.
    is_favorite: initialValues.is_favorite,
  })

  // What Save would have sent when the form opened; anything else is an unsaved change, also after an import.
  const [savedSnapshot] = useState(() => JSON.stringify(toTemplateIn()))
  const isDirty = JSON.stringify(toTemplateIn()) !== savedSnapshot

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = toTemplateIn()
    // A new template starts in the folder of the last saved one.
    saveLastFolder(data.folder)
    onSubmit(data)
  }

  return (
    <form className={templateFormCls} onSubmit={handleSubmit}>
      <div className={editorHeaderCls}>
        <div className={editorTitleBlockCls}>
          <span className={breadcrumbCls}>
            <Link className={breadcrumbLinkCls} to="/">
              My templates
            </Link>
            {folder.trim() !== '' && (
              <>
                {' / '}
                <Link
                  className={breadcrumbLinkCls}
                  to={`/?${new URLSearchParams({ folder: folder.trim() })}`}
                >
                  {folder.trim()}
                </Link>
              </>
            )}
          </span>
          <h2 className={pageHeaderTitleCls}>{name.trim() || 'New template'}</h2>
        </div>
        <ImportTradeUrl onImported={applySearch} />
      </div>
      <div className={editorColumnsCls}>
        <div className={editorSectionCls}>
          <h3 className={sectionHeadingCls}>Template</h3>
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
            <select
              className={selectCls}
              value={showFolderInput ? NEW_FOLDER : folder}
              onChange={(e) => {
                const value = e.target.value
                setIsNewFolder(value === NEW_FOLDER)
                setFolder(value === NEW_FOLDER ? '' : value)
              }}
            >
              <option value="">No folder</option>
              {existingFolders.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              <option value={NEW_FOLDER}>+ New folder…</option>
            </select>
            {showFolderInput && (
              <input
                className={inputCls}
                aria-label="New folder name"
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                maxLength={50}
                placeholder="New folder, e.g. Boots"
              />
            )}
          </label>
          <div className={labelCls}>
            Tags
            <TagInput tags={tags} suggestions={tagSuggestions} onChange={setTags} />
          </div>
          <h3 className={sectionHeadingCls}>Search</h3>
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
          {showRarityAndLevel && (
            <div className={halfColumnsRowCls}>
              <label className={labelCls}>
                Item rarity
                <select
                  className={selectCls}
                  value={rarity}
                  onChange={(e) => setRarity(e.target.value)}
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
                    onChange={(min) => setItemLevel({ ...itemLevel, min })}
                    className={formNumberInputCls}
                  />
                  <NumberInput
                    label="Max"
                    value={itemLevel.max}
                    onChange={(max) => setItemLevel({ ...itemLevel, max })}
                    className={formNumberInputCls}
                  />
                </div>
              </div>
            </div>
          )}
          {/* Below the category, which decides whether the Equipment filters show. */}
          {shownFilterGroups.map((group) => (
            <ItemFilterGroup
              key={group.id}
              group={group}
              values={itemFilters[group.id] ?? {}}
              onChange={(values) => setItemFilters((old) => ({ ...old, [group.id]: values }))}
            />
          ))}
          <h3 className={sectionHeadingCls}>Listing</h3>
          <div className={labelCls}>
            Listing status
            <div className={segmentGroupCls} role="group" aria-label="Listing status">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={option.value === statusOption ? segmentActiveCls : segmentCls}
                  aria-pressed={option.value === statusOption}
                  title={option.label}
                  onClick={() => setStatusOption(option.value)}
                >
                  {option.shortLabel}
                </button>
              ))}
            </div>
          </div>
          <div className={priceRowCls}>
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
        <div className={statGroupListCls}>
          <h3 className={sectionHeadingCls}>Stat filters</h3>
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
            className={addStatGroupCls}
            type="button"
            onClick={() => setStatGroups((groups) => [...groups, EMPTY_STAT_GROUP])}
          >
            + Add stat group
          </button>
        </div>
      </div>
      <div className={bottomBarCls}>
        <label className={publicCheckboxCls}>
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          Public in Library
        </label>
        <p className={bottomBarHintCls}>
          {error ? (
            <span className={statusErrorTextCls}>{error.message}</span>
          ) : (
            'Everyone using the app can see and copy public templates.'
          )}
        </p>
        {isDirty && <span className={unsavedTextCls}>Unsaved changes</span>}
        <Link className={secondaryButtonCls} to="/">
          Cancel
        </Link>
        <button className={submitButtonCls} type="submit" disabled={isPending}>
          Save template
        </button>
      </div>
    </form>
  )
}
