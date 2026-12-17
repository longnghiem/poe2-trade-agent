import type { ConfirmedPriceRange } from '../api/schemas'
import { useConfirmedRanges, useDeleteConfirmedRange } from '../hooks/useUtils'
import { timeAgo } from '../lib/dates'
import { formatPrices } from '../lib/priceRanges'
import {
  hintTextCls,
  marketWideSectionCls,
  mutedTextCls,
  secondaryButtonCls,
  sectionTitleCls,
  statusErrorTextCls,
  tableCellCls,
  tableCls,
  tableHeadCellCls,
  tableHeadNumberCellCls,
  tableNumberCellCls,
  tableScrollCls,
  uniqueNameCls,
} from '../styles'

/** Your confirmed price ranges in the league ({@link useConfirmedRanges}), the last changed first, with Delete. */
export function ConfirmedRangesList({ league }: { league: string }) {
  const confirmedQuery = useConfirmedRanges(league)
  const deleteMutation = useDeleteConfirmedRange()

  function remove(entry: ConfirmedPriceRange) {
    if (window.confirm(`Delete "${entry.item_name}"?`)) {
      deleteMutation.mutate(entry.id)
    }
  }

  function body() {
    if (league === '') return <p className={mutedTextCls}>Choose a league in the sidebar first.</p>
    if (confirmedQuery.isPending) return <p className={mutedTextCls}>Loading...</p>
    if (confirmedQuery.isError) {
      return <p className={statusErrorTextCls}>{confirmedQuery.error.message}</p>
    }
    if (confirmedQuery.data.length === 0) {
      return <p className={mutedTextCls}>Nothing confirmed in this league yet.</p>
    }
    return (
      <div className={tableScrollCls}>
        <table className={tableCls}>
          <thead>
            <tr>
              <th className={tableHeadCellCls}>Item</th>
              <th className={tableHeadCellCls}>Mod</th>
              <th className={tableHeadNumberCellCls}>Low–high</th>
              <th className={tableHeadCellCls}>Note</th>
              <th className={tableHeadCellCls}>Updated</th>
              <th className={tableHeadCellCls} />
            </tr>
          </thead>
          <tbody>
            {confirmedQuery.data.map((entry) => (
              <tr key={entry.id}>
                <td className={tableCellCls}>
                  <span className={uniqueNameCls}>{entry.item_name}</span>
                </td>
                <td className={tableCellCls}>{entry.mod_text}</td>
                <td className={tableNumberCellCls}>{formatPrices(entry)}</td>
                <td className={tableCellCls}>{entry.note}</td>
                <td className={tableCellCls}>{timeAgo(entry.updated_at)}</td>
                <td className={tableCellCls}>
                  <button
                    type="button"
                    className={secondaryButtonCls}
                    disabled={deleteMutation.isPending}
                    onClick={() => remove(entry)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <section className={marketWideSectionCls}>
      <h3 className={sectionTitleCls}>Confirmed list</h3>
      <p className={hintTextCls}>Your own prices for this league. Only you see them.</p>
      {body()}
      {deleteMutation.error && <p className={statusErrorTextCls}>{deleteMutation.error.message}</p>}
    </section>
  )
}
