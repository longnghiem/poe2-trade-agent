import { useState } from 'react'
import type { CurrencyRatios } from '../api/schemas'
import { convertCurrency, CURRENCIES, CURRENCY_LABELS, type Currency } from '../lib/currencies'
import { formatAmount } from '../lib/numbers'
import {
  amountCls,
  converterRowCls,
  inputCls,
  labelCls,
  marketPanelCls,
  mutedTextCls,
  ratioListCls,
  ratioRowCls,
  sectionTitleCls,
  selectCls,
} from '../styles'

/** Converts an amount of one currency into the other two, with the league's {@link CurrencyRatios}. */
export function PriceConverter({ ratios }: { ratios: CurrencyRatios }) {
  // The text in the box, so it can be empty while you type.
  const [amount, setAmount] = useState('1')
  const [from, setFrom] = useState<Currency>('divine')
  const value = Number(amount)
  const isValid = amount.trim() !== '' && Number.isFinite(value) && value >= 0

  return (
    <section className={marketPanelCls}>
      <h3 className={sectionTitleCls}>Price converter</h3>
      <div className={converterRowCls}>
        <label className={labelCls}>
          Amount
          <input
            type="number"
            min="0"
            step="any"
            className={inputCls}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <label className={labelCls}>
          Currency
          <select
            className={selectCls}
            value={from}
            onChange={(event) =>
              setFrom(CURRENCIES.find((currency) => currency === event.target.value) ?? 'divine')
            }
          >
            {CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {CURRENCY_LABELS[currency]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {isValid ? (
        <ul className={ratioListCls}>
          {CURRENCIES.filter((to) => to !== from).map((to) => (
            <li key={to} className={ratioRowCls}>
              <span>=</span>
              <span>
                <span className={amountCls}>
                  {formatAmount(convertCurrency(value, from, to, ratios))}
                </span>{' '}
                {CURRENCY_LABELS[to]}s
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={mutedTextCls}>Type an amount.</p>
      )}
    </section>
  )
}
