/** A price or ratio for reading: whole numbers from 100 up, two decimals from 1, three significant digits below 1. */
export function formatAmount(value: number): string {
  if (value >= 100) {
    return Math.round(value).toLocaleString('en-US')
  }
  if (value >= 1) {
    return value.toFixed(2)
  }
  return value.toPrecision(3)
}

/** A change in %, with its sign, e.g. "+12.3 %", "−4.0 %" or "0.0 %". */
export function formatChange(percent: number): string {
  const sign = percent > 0 ? '+' : percent < 0 ? '−' : ''
  return `${sign}${Math.abs(percent).toFixed(1)} %`
}
/** An amount of Divine Orbs, rounded to one decimal, e.g. "1,234.5" or "0.5". */
export function formatDivine(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}
