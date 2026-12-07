import { NO_FILTERS } from '../api/library'
import { useLibrary } from '../hooks/useLibrary'
import { useLibraryCategory } from '../hooks/useLibraryCategory'
import { categoryLabel } from '../lib/tradeOptions'
import {
  sideCountCls,
  sideHeadingCls,
  sideItemActiveCls,
  sideItemCls,
  sideSectionCls,
} from '../styles'

/**
 * The Library's sidebar: All categories, then each category that has public templates, with its count. The counts come
 * from the newest public templates (the list without filters), so they don't change while you search.
 */
export function LibraryCategoryNav() {
  const { data: templates } = useLibrary(NO_FILTERS)
  const { category, setCategory } = useLibraryCategory()

  // Nothing while the list loads or if it failed; the page shows that.
  if (!templates) return null

  // Templates for any item have no category to pick; they're only under All categories.
  const counts = new Map<string, number>()
  for (const template of templates) {
    if (template.category !== null) {
      counts.set(template.category, (counts.get(template.category) ?? 0) + 1)
    }
  }
  const entries: [string, string, number][] = [
    ['', 'All categories', templates.length],
    ...[...counts]
      .map(([value, count]): [string, string, number] => [value, categoryLabel(value), count])
      .sort((a, b) => a[1].localeCompare(b[1])),
  ]

  return (
    <section className={sideSectionCls}>
      <h2 className={sideHeadingCls}>Category</h2>
      {entries.map(([value, label, count]) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === category}
          className={value === category ? sideItemActiveCls : sideItemCls}
          onClick={() => setCategory(value)}
        >
          <span>{label}</span>
          <span className={sideCountCls}>{count}</span>
        </button>
      ))}
    </section>
  )
}
