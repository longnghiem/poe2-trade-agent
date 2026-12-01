/** The steps of {@link timeAgo}: a unit, and how many seconds one of it has. */
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

/** The browser's own wording: "yesterday", "2 days ago", "last month". */
const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** How long ago `isoDate` was, in the largest unit that fits, e.g. "3 hours ago"; "just now" under a minute. */
export function timeAgo(isoDate: string): string {
  const seconds = (Date.now() - new Date(isoDate).getTime()) / 1000
  for (const [unit, unitSeconds] of UNITS) {
    if (seconds >= unitSeconds) return relativeTime.format(-Math.floor(seconds / unitSeconds), unit)
  }
  return 'just now'
}
