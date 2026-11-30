import type { ReactNode } from 'react'
import type { Template } from '../api/schemas'
import { categoryLabel, currencyLabel } from '../lib/tradeOptions'
import {
  cardActionsCls,
  cardCls,
  cardHeaderCls,
  cardTitleCls,
  favoriteButtonCls,
  favoriteOffCls,
  favoriteOnCls,
  hintTextCls,
  mutedTextCls,
  publicBadgeCls,
  tagCls,
  tagListCls,
} from '../styles'

/** How many mod names a card shows before "+N more". */
const MAX_MODS_SHOWN = 3

interface TemplateCardProps {
  template: Template
  /** The buttons; each page passes its own. */
  actions: ReactNode
  /** A line under the name, e.g. "by alice". The library passes it; every template there is public, so it has no Public badge. */
  byline?: string
  /** Shows the star that adds the template to Favorites or takes it out; without it, no star. */
  onToggleFavorite?: () => void
}

/** One template: its name, what it searches for, and the buttons the page passes as `actions`. */
export function TemplateCard({ template, actions, byline, onToggleFavorite }: TemplateCardProps) {
  const modLabels = template.stat_groups.flatMap((group) =>
    group.mod_filters.map((filter) => filter.label),
  )
  const hiddenMods = modLabels.length - MAX_MODS_SHOWN

  return (
    <li className={cardCls}>
      <div className={cardHeaderCls}>
        <h4 className={cardTitleCls}>{template.name}</h4>
        {!byline && template.is_public && <span className={publicBadgeCls}>Public</span>}
        {onToggleFavorite && (
          <button
            type="button"
            className={`${favoriteButtonCls} ${template.is_favorite ? favoriteOnCls : favoriteOffCls}`}
            aria-label={template.is_favorite ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-pressed={template.is_favorite}
            onClick={onToggleFavorite}
          >
            {template.is_favorite ? '★' : '☆'}
          </button>
        )}
      </div>
      {byline && <p className={hintTextCls}>{byline}</p>}
      <p className={mutedTextCls}>
        {categoryLabel(template.category)}
        {template.max_price !== null &&
          ` · up to ${template.max_price} ${currencyLabel(template.price_currency)}`}
      </p>
      {modLabels.length > 0 && (
        <p>
          {modLabels.slice(0, MAX_MODS_SHOWN).join(', ')}
          {hiddenMods > 0 && ` +${hiddenMods} more`}
        </p>
      )}
      {template.tags.length > 0 && (
        <ul className={tagListCls}>
          {template.tags.map((tag) => (
            <li key={tag} className={tagCls}>
              {tag}
            </li>
          ))}
        </ul>
      )}
      <div className={cardActionsCls}>{actions}</div>
    </li>
  )
}
