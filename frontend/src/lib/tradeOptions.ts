import type { StatGroup, TradeSearch } from '../api/schemas'

/** One choice in a dropdown: `value` is what the trade site expects, `label` is what the user sees. */
export interface Option<T extends string = string> {
  value: T
  label: string
}

/**
 * Item categories of the trade site; the empty value means any item.
 * The backend keeps any string here (`TradeSearch.category` in backend/app/models/trade.py), so this list is only what the editor offers.
 */
export const CATEGORY_OPTIONS: Option[] = [
  { value: '', label: 'Any item' },
  { value: 'armour.helmet', label: 'Helmet' },
  { value: 'armour.chest', label: 'Body Armour' },
  { value: 'armour.gloves', label: 'Gloves' },
  { value: 'armour.boots', label: 'Boots' },
  { value: 'armour.shield', label: 'Shield' },
  { value: 'armour.buckler', label: 'Buckler' },
  { value: 'armour.focus', label: 'Focus' },
  { value: 'armour.quiver', label: 'Quiver' },
  { value: 'accessory.amulet', label: 'Amulet' },
  { value: 'accessory.ring', label: 'Ring' },
  { value: 'accessory.belt', label: 'Belt' },
  { value: 'jewel', label: 'Jewel' },
  { value: 'flask', label: 'Flask' },
  { value: 'flask.charm', label: 'Charm' },
  { value: 'weapon.bow', label: 'Bow' },
  { value: 'weapon.crossbow', label: 'Crossbow' },
  { value: 'weapon.wand', label: 'Wand' },
  { value: 'weapon.staff', label: 'Staff' },
  { value: 'weapon.warstaff', label: 'Quarterstaff' },
  { value: 'weapon.sceptre', label: 'Sceptre' },
  { value: 'weapon.spear', label: 'Spear' },
  { value: 'weapon.flail', label: 'Flail' },
  { value: 'weapon.talisman', label: 'Talisman' },
  { value: 'weapon.onemace', label: 'One Hand Mace' },
  { value: 'weapon.twomace', label: 'Two Hand Mace' },
  { value: 'weapon.oneaxe', label: 'One Hand Axe' },
  { value: 'weapon.twoaxe', label: 'Two Hand Axe' },
  { value: 'weapon.onesword', label: 'One Hand Sword' },
  { value: 'weapon.twosword', label: 'Two Hand Sword' },
  { value: 'weapon.dagger', label: 'Dagger' },
  { value: 'weapon.claw', label: 'Claw' },
  { value: 'map.waystone', label: 'Waystone' },
  { value: 'map.tablet', label: 'Tablet' },
]

/**
 * Which sellers to show on the trade site, as it labels them, and a short label for the editor's buttons; the values
 * must match `StatusOption` in backend/app/models/trade.py.
 */
export const STATUS_OPTIONS: (Option<TradeSearch['status_option']> & { shortLabel: string })[] = [
  { value: 'securable', label: 'Instant Buyout', shortLabel: 'Instant' },
  { value: 'available', label: 'Instant Buyout and In Person', shortLabel: 'Instant + in person' },
  { value: 'any', label: 'Any', shortLabel: 'Any' },
]

/** The kinds of stat group, named as on the trade site; the values must match `StatGroupType` in backend/app/models/trade.py. */
export const STAT_GROUP_TYPE_OPTIONS: (Option<StatGroup['type']> & { hint: string })[] = [
  { value: 'and', label: 'And', hint: 'every filter must match' },
  { value: 'count', label: 'Count', hint: 'at least this many match' },
  { value: 'weight', label: 'Weighted Sum', hint: 'the weighted total must be in range' },
]

/**
 * The trade site's heading for each mod source (`Mod.source` in backend/app/models/mod.py); it calls `rune` "Augment".
 * The keys are every source the mod import stores. `SOURCES` in backend/app/services/mods.py has all but `crafted`:
 * the trade site has no crafted group, so those mods are sorted last.
 */
const SOURCE_LABELS: Record<string, string> = {
  pseudo: 'Pseudo',
  explicit: 'Explicit',
  implicit: 'Implicit',
  fractured: 'Fractured',
  enchant: 'Enchant',
  rune: 'Augment',
  desecrated: 'Desecrated',
  sanctum: 'Sanctum',
  skill: 'Skill',
  crafted: 'Crafted',
}

/** The readable name of a mod source, e.g. "Augment" for `rune`; an unknown source is shown as it is. */
export function sourceLabel(source: string): string {
  return SOURCE_LABELS[source] ?? source
}

/**
 * The currencies a max price can be in, as on the trade site; the empty value compares prices in Exalted Orb equivalents.
 * The backend keeps any string here (`TradeSearch.price_currency` in backend/app/models/trade.py), so this list is only what the editor offers.
 */
export const CURRENCY_OPTIONS: Option[] = [
  { value: '', label: 'Exalted Orb Equivalent' },
  { value: 'exalted_divine', label: 'Exalted or Divine Orbs' },
  { value: 'aug', label: 'Orb of Augmentation' },
  { value: 'transmute', label: 'Orb of Transmutation' },
  { value: 'exalted', label: 'Exalted Orb' },
  { value: 'regal', label: 'Regal Orb' },
  { value: 'chaos', label: 'Chaos Orb' },
  { value: 'vaal', label: 'Vaal Orb' },
  { value: 'alch', label: 'Orb of Alchemy' },
  { value: 'divine', label: 'Divine Orb' },
  { value: 'annul', label: 'Orb of Annulment' },
  { value: 'mirror', label: 'Mirror of Kalandra' },
]

/** The label of the option with this value; `null` finds the empty option, and an unknown value is shown as it is. */
function optionLabel(options: Option[], value: string | null): string {
  return options.find((option) => option.value === (value ?? ''))?.label ?? value ?? ''
}

/** The readable name of a category, e.g. "Boots" for `armour.boots`. */
export function categoryLabel(category: string | null): string {
  return optionLabel(CATEGORY_OPTIONS, category)
}

/** The trade site's name for a kind of stat group, e.g. "Weighted Sum" for `weight`. */
export function statGroupTypeLabel(type: StatGroup['type']): string {
  return optionLabel(STAT_GROUP_TYPE_OPTIONS, type)
}

/** What a kind of stat group asks for, in a few words, e.g. "at least this many match" for `count`. */
export function statGroupTypeHint(type: StatGroup['type']): string {
  return STAT_GROUP_TYPE_OPTIONS.find((option) => option.value === type)?.hint ?? ''
}

/** The readable name of a currency, e.g. "Divine Orb" for `divine`. */
export function currencyLabel(currency: string | null): string {
  return optionLabel(CURRENCY_OPTIONS, currency)
}

/** Short names for the currencies whose value isn't short already; the empty value is Exalted Orb Equivalent. */
const CURRENCY_SHORT_LABELS: Record<string, string> = {
  '': 'ex',
  exalted: 'ex',
  divine: 'div',
  exalted_divine: 'ex/div',
}

/** A currency's short name next to a price, e.g. "div" for `divine`; the trade site's own short value otherwise, e.g. "chaos". */
export function currencyShortLabel(currency: string | null): string {
  return CURRENCY_SHORT_LABELS[currency ?? ''] ?? currency ?? ''
}

/** One of the trade site's item filters with a min and a max, e.g. the required level. */
export interface ItemFilterOption {
  /** The trade site's id for the filter, e.g. `lvl`. */
  id: string
  label: string
  /** Shown only for the item categories that start with this, e.g. `armour.`; without it, always shown. */
  categoryPrefix?: string
  /** Hidden for the item categories that start with this, e.g. `map.waystone` for the requirements. */
  hiddenForCategoryPrefix?: string
}

/** A group of item filters, as the trade site groups and names them. */
export interface ItemFilterGroupOption {
  /** The trade site's id for the group, e.g. `req_filters`. */
  id: string
  title: string
  filters: ItemFilterOption[]
}

/** The Waystone category: it has its own filters, and no requirements. */
const WAYSTONE = 'map.waystone'

/**
 * The item filters the editor offers, with the ids and names of the trade site's filter list (`api/trade2/data/filters`).
 * A pasted link keeps only the filters in `ITEM_FILTERS` (backend/app/models/trade.py), so both lists must match.
 */
export const ITEM_FILTER_GROUPS: ItemFilterGroupOption[] = [
  {
    id: 'equipment_filters',
    title: 'Equipment filters',
    filters: [
      { id: 'ar', label: 'Armour', categoryPrefix: 'armour.' },
      { id: 'ev', label: 'Evasion', categoryPrefix: 'armour.' },
      { id: 'es', label: 'Energy Shield', categoryPrefix: 'armour.' },
      { id: 'crit', label: 'Critical Chance', categoryPrefix: 'weapon.' },
      { id: 'pdps', label: 'Physical DPS', categoryPrefix: 'weapon.' },
      { id: 'dps', label: 'Damage per Second', categoryPrefix: 'weapon.' },
      { id: 'edps', label: 'Elemental DPS', categoryPrefix: 'weapon.' },
    ],
  },
  {
    id: 'req_filters',
    title: 'Requirements',
    filters: [
      { id: 'lvl', label: 'Level', hiddenForCategoryPrefix: WAYSTONE },
      { id: 'str', label: 'Strength', hiddenForCategoryPrefix: WAYSTONE },
      { id: 'dex', label: 'Dexterity', hiddenForCategoryPrefix: WAYSTONE },
      { id: 'int', label: 'Intelligence', hiddenForCategoryPrefix: WAYSTONE },
    ],
  },
  {
    // The trade site calls this group "Endgame Filters".
    id: 'map_filters',
    title: 'Waystone filters',
    filters: [
      { id: 'map_tier', label: 'Waystone Tier', categoryPrefix: WAYSTONE },
      { id: 'map_magic_monsters', label: 'Monster Effectiveness', categoryPrefix: WAYSTONE },
      { id: 'map_bonus', label: 'Waystone Drop Chance', categoryPrefix: WAYSTONE },
      { id: 'map_experience', label: 'Waystone Experience', categoryPrefix: WAYSTONE },
      { id: 'map_packsize', label: 'Waystone Packsize', categoryPrefix: WAYSTONE },
      { id: 'map_iir', label: 'Waystone IIR', categoryPrefix: WAYSTONE },
      { id: 'map_revives', label: 'Waystone Revives', categoryPrefix: WAYSTONE },
      { id: 'map_gold', label: 'Waystone Gold', categoryPrefix: WAYSTONE },
    ],
  },
]

/**
 * The item filters the form shows for an item category (`''` is any item), by group; a group without
 * any, e.g. Equipment filters on a ring, is left out.
 */
export function itemFilterGroupsFor(category: string): ItemFilterGroupOption[] {
  return ITEM_FILTER_GROUPS.map((group) => ({
    ...group,
    filters: group.filters.filter(
      (filter) =>
        (!filter.categoryPrefix || category.startsWith(filter.categoryPrefix)) &&
        !(filter.hiddenForCategoryPrefix && category.startsWith(filter.hiddenForCategoryPrefix)),
    ),
  })).filter((group) => group.filters.length > 0)
}
