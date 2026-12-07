import { type KeyboardEvent, type MouseEvent, type ReactNode, useState } from 'react'
import type { Template } from '../api/schemas'
import { useTemplateTradeLink } from '../hooks/useTradeLinks'
import { timeAgo } from '../lib/dates'
import { categoryLabel, currencyLabel, currencyShortLabel } from '../lib/tradeOptions'
import {
  aboveCardLinkCls,
  cardActionsCls,
  cardClickableCls,
  cardCls,
  cardRippleCls,
  cardSideCls,
  cardHeaderCls,
  cardLinkCls,
  cardMainCls,
  cardPriceCls,
  cardTitleCls,
  cardWideActionsCls,
  cardWideCls,
  cardWideNameCls,
  cardWideMetaCls,
  cardWideOwnerCls,
  cardWideTagsCls,
  favoriteButtonCls,
  favoriteOffCls,
  favoriteOnCls,
  hintTextCls,
  mutedTextCls,
  publicBadgeCls,
  tagCls,
  tagListCls,
  tagListWideCls,
} from '../styles'

interface TemplateCardProps {
  template: Template
  /** The buttons; each page passes its own. */
  actions: ReactNode
  /**
   * A line under the name, e.g. "by alice". The library passes it; every template there is public, so it has no Public
   * badge. Without it, the line says when the template was last changed.
   */
  byline?: string
  /** Shows the star that adds the template to Favorites or takes it out; without it, no star. */
  onToggleFavorite?: () => void
  /**
   * Opens the template on the trade site when the card is clicked (not one of its buttons) or gets Enter,
   * while its link isn't there yet; once it is, the card is that link.
   */
  onOpen: () => void
  /**
   * One card per row, as wide as the page, in four columns: the name, the tags, the category and price with the
   * `byline` after them, the buttons; no "Changed …" line. Without it, the card is half as wide.
   */
  wide?: boolean
}

/** Where a ripple starts, inside the card, and how big it grows; `id` restarts the animation on each new hover. */
interface Ripple {
  id: number
  x: number
  y: number
  size: number
}

/** One template: its name, what it searches for, and the buttons the page passes as `actions`. */
export function TemplateCard({
  template,
  actions,
  byline,
  onToggleFavorite,
  onOpen,
  wide = false,
}: TemplateCardProps) {
  const [ripple, setRipple] = useState<Ripple | null>(null)
  const { data: tradeLink } = useTemplateTradeLink(template)

  // A faint circle grows from where the pointer came in, about as wide as the card, and fades out.
  const startRipple = (e: MouseEvent<HTMLLIElement>) => {
    const card = e.currentTarget.getBoundingClientRect()
    setRipple((old) => ({
      id: (old?.id ?? 0) + 1,
      x: e.clientX - card.left,
      y: e.clientY - card.top,
      size: Math.hypot(card.width, card.height),
    }))
  }

  // The card's own buttons and links (Edit, Delete, the star, ...) do their own thing, not Open.
  const handleClick = (e: MouseEvent<HTMLLIElement>) => {
    if (e.target instanceof Element && e.target.closest('button, a')) return
    onOpen()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === 'Enter' && e.target === e.currentTarget) onOpen()
  }

  const header = (
    <div className={cardHeaderCls}>
      {onToggleFavorite && (
        <button
          type="button"
          className={`${favoriteButtonCls} ${aboveCardLinkCls} ${template.is_favorite ? favoriteOnCls : favoriteOffCls}`}
          aria-label={template.is_favorite ? 'Remove from Favorites' : 'Add to Favorites'}
          title={template.is_favorite ? 'Remove from Favorites' : 'Add to Favorites'}
          aria-pressed={template.is_favorite}
          onClick={onToggleFavorite}
        >
          {template.is_favorite ? '★' : '☆'}
        </button>
      )}
      <h4 className={cardTitleCls}>
        {tradeLink ? (
          // A real link: the browser opens it in a new tab, or in the background on Ctrl+click or middle-click.
          <a
            className={cardLinkCls}
            href={tradeLink.url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open on the trade site (Ctrl+click or middle-click: in the background)"
          >
            {template.name}
          </a>
        ) : (
          template.name
        )}
      </h4>
      {!byline && template.is_public && <span className={publicBadgeCls}>Public</span>}
    </div>
  )

  const categoryAndPrice = (
    <p className={wide ? cardWideMetaCls : mutedTextCls}>
      {categoryLabel(template.category)}
      {/* e.g. "Boots · 50 ex"; above the card's link, so hovering shows the full currency name. */}
      {template.max_price !== null && (
        <>
          {' · '}
          <span className={aboveCardLinkCls} title={currencyLabel(template.price_currency)}>
            <span className={cardPriceCls}>{template.max_price}</span>{' '}
            {currencyShortLabel(template.price_currency)}
          </span>
        </>
      )}
      {wide && byline && <span className={cardWideOwnerCls}> · {byline}</span>}
    </p>
  )

  const tagList = template.tags.length > 0 && (
    <ul className={wide ? tagListWideCls : tagListCls}>
      {template.tags.map((tag) => (
        <li key={tag} className={tagCls}>
          {tag}
        </li>
      ))}
    </ul>
  )

  return (
    <li
      className={`${wide ? cardWideCls : cardCls} ${cardClickableCls}`}
      // With the link, the link itself takes the focus and the clicks.
      tabIndex={tradeLink ? undefined : 0}
      aria-label={tradeLink ? undefined : `Open ${template.name} on the trade site`}
      onMouseEnter={startRipple}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {ripple && (
        <span
          key={ripple.id}
          className={cardRippleCls}
          style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
        />
      )}
      {wide ? (
        <>
          <div className={cardWideNameCls}>{header}</div>
          <div className={cardWideTagsCls}>{tagList}</div>
          {categoryAndPrice}
          <div className={`${cardWideActionsCls} ${aboveCardLinkCls}`}>{actions}</div>
        </>
      ) : (
        <>
          <div className={cardMainCls}>
            {header}
            <p className={hintTextCls}>{byline ?? `Changed ${timeAgo(template.updated_at)}`}</p>
            {categoryAndPrice}
          </div>
          <div className={cardSideCls}>
            {tagList}
            <div className={`${cardActionsCls} ${aboveCardLinkCls}`}>{actions}</div>
          </div>
        </>
      )}
    </li>
  )
}
