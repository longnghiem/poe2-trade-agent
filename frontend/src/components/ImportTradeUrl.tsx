import { type KeyboardEvent, useId, useState } from 'react'
import type { TradeSearch } from '../api/schemas'
import { useParseTradeUrl } from '../hooks/useTradeLinks'
import {
  hintTextCls,
  importBoxCls,
  importRowCls,
  inputCls,
  secondaryButtonCls,
  statusErrorTextCls,
  warningTextCls,
} from '../styles'

interface ImportTradeUrlProps {
  /** Gets the search read from the link; the league in the link isn't used. */
  onImported: (search: TradeSearch) => void
}

/** A box for a trade-site search link; Import reads it and hands the search to the form, then lists what wasn't imported. */
export function ImportTradeUrl({ onImported }: ImportTradeUrlProps) {
  const [url, setUrl] = useState('')
  const parseMutation = useParseTradeUrl()
  const inputId = useId()
  const skipped = parseMutation.data?.skipped ?? []

  const importUrl = () =>
    parseMutation.mutate(url.trim(), { onSuccess: (result) => onImported(result.search) })

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      // Enter here imports the link instead of saving the template.
      e.preventDefault()
      if (url.trim() !== '') importUrl()
    }
  }

  return (
    <div className={importBoxCls}>
      <label htmlFor={inputId}>Import from a trade site link</label>
      <div className={importRowCls}>
        <input
          id={inputId}
          className={`${inputCls} flex-1`}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="https://www.pathofexile.com/trade2/search/poe2/..."
        />
        <button
          className={secondaryButtonCls}
          type="button"
          disabled={url.trim() === '' || parseMutation.isPending}
          onClick={importUrl}
        >
          Import
        </button>
      </div>
      <p className={hintTextCls}>
        Replaces the item category, listing status, price, requirements and stat filters. The league
        in the link isn't used.
      </p>
      {parseMutation.error && <p className={statusErrorTextCls}>{parseMutation.error.message}</p>}
      {skipped.length > 0 && (
        <p className={warningTextCls}>
          Not imported: {skipped.join(', ')}. The template may find more items than the link.
        </p>
      )}
    </div>
  )
}
