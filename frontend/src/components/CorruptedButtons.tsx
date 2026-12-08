import type { TradeSearch } from '../api/schemas'
import { CORRUPTED_OPTIONS } from '../lib/tradeOptions'
import { labelCls, segmentActiveCls, segmentCls, segmentGroupCls } from '../styles'

interface CorruptedButtonsProps {
  /** `true` is Yes, `false` is No, `null` is Any. */
  corrupted: TradeSearch['corrupted']
  onChange: (corrupted: TradeSearch['corrupted']) => void
}

/** The trade site's Corrupted filter as three buttons, Any, Yes and No, like the listing status. */
export function CorruptedButtons({ corrupted, onChange }: CorruptedButtonsProps) {
  return (
    <div className={labelCls}>
      Corrupted
      <div className={segmentGroupCls} role="group" aria-label="Corrupted">
        {CORRUPTED_OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            className={option.value === corrupted ? segmentActiveCls : segmentCls}
            aria-pressed={option.value === corrupted}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
