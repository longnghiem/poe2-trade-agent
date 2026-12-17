import { Fragment, useState } from 'react'
import { useCandidates, useConfirmedRanges } from '../hooks/useUtils'
import { timeAgo } from '../lib/dates'
import { formatDivine } from '../lib/numbers'
import { baseTypeOf, formatPrices, newestByKey, rangeKey } from '../lib/priceRanges'
import {
  candidateLinksCls,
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
  textLinkCls,
  uniqueNameCls,
} from '../styles'
import { ConfirmRangeForm } from './ConfirmRangeForm'

/**
 * Uniques whose price may depend on one mod's roll ({@link useCandidates}), with trade links to a low and a high roll.
 * A row the user confirmed ({@link useConfirmedRanges}) shows their two prices instead of poe.ninja's one price.
 */
export function PriceRangeCandidates({ league }: { league: string }) {
  const candidatesQuery = useCandidates(league)
  const confirmedQuery = useConfirmedRanges(league)
  // The row whose confirm form is open, by its rangeKey.
  const [pickedKey, setPickedKey] = useState<string | null>(null)
  const confirmedByKey = newestByKey(confirmedQuery.data ?? [])

  function body() {
    if (league === '') return <p className={mutedTextCls}>Choose a league in the sidebar first.</p>
    if (candidatesQuery.isPending) return <p className={mutedTextCls}>Loading...</p>
    if (candidatesQuery.isError) {
      return <p className={statusErrorTextCls}>{candidatesQuery.error.message}</p>
    }
    if (candidatesQuery.data.length === 0) {
      return <p className={mutedTextCls}>No unique prices for this league.</p>
    }
    return (
      <div className={tableScrollCls}>
        <table className={tableCls}>
          <thead>
            <tr>
              <th className={tableHeadCellCls}>Item</th>
              <th className={tableHeadCellCls}>Mod</th>
              <th className={tableHeadNumberCellCls}>Price</th>
              <th className={tableHeadCellCls}>Trade links</th>
              <th className={tableHeadCellCls} />
            </tr>
          </thead>
          <tbody>
            {candidatesQuery.data.map((candidate) => {
              const key = rangeKey(candidate.item_name, candidate.mod_text)
              const confirmed = confirmedByKey.get(key)
              return (
                <Fragment key={key}>
                  <tr>
                    <td className={tableCellCls}>
                      <div className={uniqueNameCls}>{candidate.name}</div>
                      <div className={hintTextCls}>{baseTypeOf(candidate)}</div>
                    </td>
                    <td className={tableCellCls}>{candidate.mod_text}</td>
                    <td className={tableNumberCellCls}>
                      {confirmed
                        ? formatPrices(confirmed)
                        : `${formatDivine(candidate.price_divine)} div`}
                      {confirmed && (
                        <div className={hintTextCls}>confirmed {timeAgo(confirmed.updated_at)}</div>
                      )}
                    </td>
                    <td className={tableCellCls}>
                      {candidate.worst_url && candidate.best_url ? (
                        <div className={candidateLinksCls}>
                          <a
                            className={textLinkCls}
                            href={candidate.worst_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Low roll ≤ {candidate.worst_max} ↗
                          </a>
                          <a
                            className={textLinkCls}
                            href={candidate.best_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            High roll ≥ {candidate.best_min} ↗
                          </a>
                        </div>
                      ) : (
                        <span className={mutedTextCls}>no trade link</span>
                      )}
                    </td>
                    <td className={tableCellCls}>
                      <button
                        type="button"
                        className={secondaryButtonCls}
                        onClick={() => setPickedKey(key)}
                      >
                        {confirmed ? 'Edit' : 'Confirm'}
                      </button>
                    </td>
                  </tr>
                  {pickedKey === key && (
                    <tr>
                      <td className={tableCellCls} colSpan={5}>
                        <ConfirmRangeForm
                          league={league}
                          candidate={candidate}
                          entry={confirmed}
                          onDone={() => setPickedKey(null)}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <section className={marketWideSectionCls}>
      <h3 className={sectionTitleCls}>Potential flipping candidates</h3>
      <p className={hintTextCls}>
        These are the unique items that have a mod with a wide range of rolls. Thus they are often
        mispriced.
      </p>
      {body()}
    </section>
  )
}
