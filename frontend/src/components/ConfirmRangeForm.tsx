import { type SubmitEvent, useState } from 'react'
import type { ConfirmedPriceRange, PriceRangeCandidate } from '../api/schemas'
import { useSaveConfirmedRange } from '../hooks/useUtils'
import { CURRENCIES, CURRENCY_LABELS, type Currency } from '../lib/currencies'
import { priceError } from '../lib/priceRanges'
import {
  confirmFormCls,
  formActionsCls,
  hintTextCls,
  inputCls,
  labelCls,
  marketControlsCls,
  secondaryButtonCls,
  sectionHeadingCls,
  selectCls,
  statusErrorTextCls,
  submitButtonCls,
} from '../styles'

interface ConfirmRangeFormProps {
  league: string
  candidate: PriceRangeCandidate
  /** The entry being edited; a new one is saved when it's missing. */
  entry: ConfirmedPriceRange | undefined
  /** Closes the form, after a save or on Cancel. */
  onDone: () => void
}

/**
 * Saves the two prices the user saw for a candidate's low and high roll, with {@link useSaveConfirmedRange}. It copies
 * `entry` into its boxes only when it is created; each candidate row creates its own form.
 */
export function ConfirmRangeForm({ league, candidate, entry, onDone }: ConfirmRangeFormProps) {
  // The texts in the boxes, so they can be empty while you type.
  const [low, setLow] = useState(entry ? String(entry.low_price) : '')
  const [high, setHigh] = useState(entry ? String(entry.high_price) : '')
  const [currency, setCurrency] = useState<Currency>(entry?.currency ?? 'divine')
  const [note, setNote] = useState(entry?.note ?? '')
  const [formError, setFormError] = useState<string | null>(null)
  const saveMutation = useSaveConfirmedRange()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const error = priceError(low, high)
    setFormError(error)
    if (error !== null) return
    saveMutation.mutate(
      {
        id: entry?.id,
        input: {
          league,
          item_name: candidate.item_name,
          mod_text: candidate.mod_text,
          low_price: Number(low),
          high_price: Number(high),
          currency,
          note: note.trim() || null,
        },
      },
      { onSuccess: onDone },
    )
  }

  return (
    <form className={confirmFormCls} onSubmit={handleSubmit}>
      <div>
        <h4 className={sectionHeadingCls}>
          {entry ? 'Edit' : 'Confirm'}: {candidate.item_name}
        </h4>
        <p className={hintTextCls}>{candidate.mod_text}</p>
      </div>
      <div className={marketControlsCls}>
        <label className={labelCls}>
          Low roll's price
          <input
            type="number"
            min="0"
            step="any"
            className={inputCls}
            value={low}
            onChange={(event) => setLow(event.target.value)}
          />
        </label>
        <label className={labelCls}>
          High roll's price
          <input
            type="number"
            min="0"
            step="any"
            className={inputCls}
            value={high}
            onChange={(event) => setHigh(event.target.value)}
          />
        </label>
        <label className={labelCls}>
          Currency
          <select
            className={selectCls}
            value={currency}
            onChange={(event) =>
              setCurrency(CURRENCIES.find((option) => option === event.target.value) ?? 'divine')
            }
          >
            {CURRENCIES.map((option) => (
              <option key={option} value={option}>
                {CURRENCY_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={labelCls}>
        Note
        <input
          className={inputCls}
          value={note}
          maxLength={300}
          placeholder="e.g. Bear 12 s at 89, 20 s at 590"
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      <div className={formActionsCls}>
        <button type="submit" className={submitButtonCls} disabled={saveMutation.isPending}>
          Save
        </button>
        <button type="button" className={secondaryButtonCls} onClick={onDone}>
          Cancel
        </button>
      </div>
      {formError && <p className={statusErrorTextCls}>{formError}</p>}
      {saveMutation.error && <p className={statusErrorTextCls}>{saveMutation.error.message}</p>}
    </form>
  )
}
