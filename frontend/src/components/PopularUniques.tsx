import { useState } from 'react'
import type { UniqueType } from '../api/schemas'
import { useUniquePrices } from '../hooks/useUtils'
import { formatChange, formatDivine } from '../lib/numbers'
import {
  topUniques,
  UNIQUE_SORT_OPTIONS,
  UNIQUE_TYPE_OPTIONS,
  type UniqueSortKey,
} from '../lib/uniques'
import {
  changeCellDownCls,
  changeCellHugeDownCls,
  changeCellHugeUpCls,
  changeCellSmallCls,
  changeCellUpCls,
  hintTextCls,
  inputCls,
  labelCls,
  marketControlsCls,
  marketWideSectionCls,
  mutedTextCls,
  sectionTitleCls,
  selectCls,
  statusErrorTextCls,
  tableCellCls,
  tableCls,
  tableHeadCellCls,
  tableHeadNumberCellCls,
  tableNumberCellCls,
  tableScrollCls,
  uniqueIconCls,
  uniqueItemCls,
  uniqueNameCls,
} from '../styles'

/** A 7-day change below this many %, up or down, is noise and shown faint. */
const BIG_CHANGE_PERCENT = 10
/** A 7-day change of at least this many %, up or down, is shown bold on a tinted background. */
const HUGE_CHANGE_PERCENT = 50

/** The style of a 7-day change cell: the bigger the change, the more it stands out; teal up, red down. */
function changeCellCls(percent: number | null): string {
  if (percent === null || Math.abs(percent) < BIG_CHANGE_PERCENT) {
    return changeCellSmallCls
  }
  if (Math.abs(percent) >= HUGE_CHANGE_PERCENT) {
    return percent > 0 ? changeCellHugeUpCls : changeCellHugeDownCls
  }
  return percent > 0 ? changeCellUpCls : changeCellDownCls
}

/** The most traded uniques of a category, from {@link useUniquePrices}: a price floor, a sort and the top rows
 * ({@link topUniques}). */
export function PopularUniques({ league }: { league: string }) {
  const [uniqueType, setUniqueType] = useState<UniqueType>('UniqueWeapons')
  // The text in the box, so it can be empty while you type.
  const [minPrice, setMinPrice] = useState('1')
  const [sortBy, setSortBy] = useState<UniqueSortKey>('market_value')
  const pricesQuery = useUniquePrices(league, uniqueType)

  function body() {
    if (league === '') return <p className={mutedTextCls}>Choose a league in the sidebar first.</p>
    if (pricesQuery.isPending) return <p className={mutedTextCls}>Loading...</p>
    if (pricesQuery.isError) {
      return <p className={statusErrorTextCls}>{pricesQuery.error.message}</p>
    }
    if (pricesQuery.data.length === 0) {
      return <p className={mutedTextCls}>No unique prices for this league.</p>
    }
    const rows = topUniques(pricesQuery.data, minPrice, sortBy)
    if (rows.length === 0) {
      return <p className={mutedTextCls}>No uniques at or above {minPrice} Divine.</p>
    }
    return (
      <div className={tableScrollCls}>
        <table className={tableCls}>
          <thead>
            <tr>
              <th className={tableHeadCellCls}>Item</th>
              <th className={tableHeadNumberCellCls}>Price (div)</th>
              <th className={tableHeadNumberCellCls}>Listed</th>
              <th className={tableHeadNumberCellCls}>Market value (div)</th>
              <th className={tableHeadNumberCellCls}>7 days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.item_name}>
                <td className={tableCellCls}>
                  <div className={uniqueItemCls}>
                    {row.icon ? (
                      <img src={row.icon} alt="" loading="lazy" className={uniqueIconCls} />
                    ) : (
                      <div className={uniqueIconCls} />
                    )}
                    <div>
                      <div className={uniqueNameCls}>{row.name}</div>
                      <div className={hintTextCls}>{row.base_type}</div>
                    </div>
                  </div>
                </td>
                <td className={tableNumberCellCls}>{formatDivine(row.price_divine)}</td>
                <td className={tableNumberCellCls}>{row.listing_count.toLocaleString('en-US')}</td>
                <td className={tableNumberCellCls}>{formatDivine(row.market_value)}</td>
                <td className={changeCellCls(row.change_7d)}>
                  {row.change_7d === null ? '–' : formatChange(row.change_7d)}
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
      <h3 className={sectionTitleCls}>Popular uniques</h3>
      <p className={hintTextCls}>
        Listed = listings on the trade site, not sales. Market value = price × listed.
      </p>
      <div className={marketControlsCls}>
        <label className={labelCls}>
          Category
          <select
            className={selectCls}
            value={uniqueType}
            onChange={(event) =>
              setUniqueType(
                UNIQUE_TYPE_OPTIONS.find((option) => option.value === event.target.value)?.value ??
                  'UniqueWeapons',
              )
            }
          >
            {UNIQUE_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelCls}>
          Min price (Divine)
          <input
            type="number"
            min="0"
            step="any"
            className={inputCls}
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
          />
        </label>
        <label className={labelCls}>
          Sort by
          <select
            className={selectCls}
            value={sortBy}
            onChange={(event) =>
              setSortBy(
                UNIQUE_SORT_OPTIONS.find((option) => option.value === event.target.value)?.value ??
                  'market_value',
              )
            }
          >
            {UNIQUE_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {body()}
    </section>
  )
}
