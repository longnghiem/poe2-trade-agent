import type { CurrencyRatios } from '../api/schemas'
import { useCurrencyRatios, useRefreshCurrencyRatios } from '../hooks/useUtils'
import { CURRENCY_LABELS, type Currency } from '../lib/currencies'
import { formatAmount } from '../lib/numbers'
import {
  amountCls,
  hintTextCls,
  marketPanelCls,
  marketPanelHeaderCls,
  mutedTextCls,
  ratioListCls,
  ratioRowCls,
  secondaryButtonCls,
  sectionTitleCls,
  statusErrorTextCls,
} from '../styles'

/** The six rows: each pair both ways, and where its value comes from. */
const RATIO_ROWS: { from: Currency; to: Currency; value: (ratios: CurrencyRatios) => number }[] = [
  { from: 'divine', to: 'exalted', value: (ratios) => ratios.divine_to_exalted },
  { from: 'exalted', to: 'divine', value: (ratios) => ratios.exalted_to_divine },
  { from: 'divine', to: 'chaos', value: (ratios) => ratios.divine_to_chaos },
  { from: 'chaos', to: 'divine', value: (ratios) => ratios.chaos_to_divine },
  { from: 'exalted', to: 'chaos', value: (ratios) => ratios.exalted_to_chaos },
  { from: 'chaos', to: 'exalted', value: (ratios) => ratios.chaos_to_exalted },
]

/** The league's Divine, Exalted and Chaos ratios, each pair both ways, with the time of the data and a Refresh button. */
export function CurrencyRatiosPanel({ league }: { league: string }) {
  const ratiosQuery = useCurrencyRatios(league)
  const refreshMutation = useRefreshCurrencyRatios()

  function body() {
    if (league === '') return <p className={mutedTextCls}>Choose a league in the sidebar first.</p>
    if (ratiosQuery.isPending) return <p className={mutedTextCls}>Loading...</p>
    if (ratiosQuery.isError) {
      return <p className={statusErrorTextCls}>{ratiosQuery.error.message}</p>
    }
    const ratios = ratiosQuery.data
    const time = new Date(ratios.fetched_at).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
    return (
      <>
        <ul className={ratioListCls}>
          {RATIO_ROWS.map(({ from, to, value }) => (
            <li key={`${from}-${to}`} className={ratioRowCls}>
              <span>1 {CURRENCY_LABELS[from]}</span>
              <span>
                <span className={amountCls}>{formatAmount(value(ratios))}</span>{' '}
                {CURRENCY_LABELS[to]}s
              </span>
            </li>
          ))}
        </ul>
        <p className={hintTextCls}>Updated {time}</p>
      </>
    )
  }

  return (
    <section className={marketPanelCls}>
      <div className={marketPanelHeaderCls}>
        <h3 className={sectionTitleCls}>Currency ratios</h3>
        <button
          type="button"
          className={secondaryButtonCls}
          disabled={league === '' || refreshMutation.isPending}
          onClick={() => refreshMutation.mutate(league)}
        >
          {refreshMutation.isPending ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      {body()}
      {refreshMutation.isError && (
        <p className={statusErrorTextCls}>{refreshMutation.error.message}</p>
      )}
    </section>
  )
}
