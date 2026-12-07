import type { CardColumns } from '../hooks/useCardColumns'
import { cardColumnsButtonActiveCls, cardColumnsButtonCls, cardColumnsToggleCls } from '../styles'
import { OneColumnIcon, TwoColumnsIcon } from './icons'

interface CardColumnsToggleProps {
  columns: CardColumns
  onChange: (columns: CardColumns) => void
}

/** Two icon buttons in one box: cards two per row, or one per row at full width. The picked one is highlighted. */
export function CardColumnsToggle({ columns, onChange }: CardColumnsToggleProps) {
  return (
    <div className={cardColumnsToggleCls} role="group" aria-label="Cards per row">
      <button
        type="button"
        className={columns === 2 ? cardColumnsButtonActiveCls : cardColumnsButtonCls}
        aria-pressed={columns === 2}
        aria-label="Two columns"
        title="Two columns"
        onClick={() => onChange(2)}
      >
        <TwoColumnsIcon />
      </button>
      <button
        type="button"
        className={columns === 1 ? cardColumnsButtonActiveCls : cardColumnsButtonCls}
        aria-pressed={columns === 1}
        aria-label="One column"
        title="One column"
        onClick={() => onChange(1)}
      >
        <OneColumnIcon />
      </button>
    </div>
  )
}
