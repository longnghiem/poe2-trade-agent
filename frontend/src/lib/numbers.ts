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
