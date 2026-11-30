import { type ReactNode, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { LibraryFilters } from '../api/library'
import type { LibraryTemplate } from '../api/schemas'
import { useAuth } from '../auth/useAuth'
import { OpenOnTradeDialog } from '../components/OpenOnTradeDialog'
import { TemplateCard } from '../components/TemplateCard'
import { useCopyTemplate, useLibrary } from '../hooks/useLibrary'
import { CATEGORY_OPTIONS } from '../lib/tradeOptions'
import {
  cardListCls,
  filterBarCls,
  filterSelectCls,
  inputCls,
  labelCls,
  mutedTextCls,
  pageTitleCls,
  secondaryButtonCls,
  statusErrorTextCls,
  textLinkCls,
} from '../styles'

const NO_FILTERS: LibraryFilters = { q: '', category: '', tag: '' }

/** Public templates from everyone, the last changed first: filter them, copy one into your templates, or open it on the trade site. */
export function LibraryPage() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const { data: templates, error, isPending } = useLibrary(filters)
  const copyMutation = useCopyTemplate()
  const navigate = useNavigate()
  const { username } = useAuth()
  // The template whose Open dialog is shown, or null.
  const [openedTemplate, setOpenedTemplate] = useState<LibraryTemplate | null>(null)

  const setFilter = (changed: Partial<LibraryFilters>) =>
    setFilters((old) => ({ ...old, ...changed }))
  const hasFilters = filters.q.trim() !== '' || filters.category !== '' || filters.tag.trim() !== ''

  // A copy opens in the editor, to rename it and change it.
  const handleCopy = (template: LibraryTemplate) =>
    copyMutation.mutate(template.id, {
      onSuccess: (copy) => navigate(`/templates/${copy.id}/edit`),
    })

  let results: ReactNode
  if (isPending) {
    results = <p className={mutedTextCls}>Loading...</p>
  } else if (error) {
    results = <p className={statusErrorTextCls}>{error.message}</p>
  } else if (templates.length === 0 && hasFilters) {
    results = <p className={mutedTextCls}>No public templates match these filters.</p>
  } else if (templates.length === 0) {
    results = (
      <p className={mutedTextCls}>
        No public templates yet. Publish one from{' '}
        <Link className={textLinkCls} to="/">
          My templates
        </Link>
        .
      </p>
    )
  } else {
    results = (
      <ul className={cardListCls}>
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            byline={`by ${template.owner_username}`}
            actions={
              <>
                <button
                  type="button"
                  className={secondaryButtonCls}
                  onClick={() => setOpenedTemplate(template)}
                >
                  Open
                </button>
                {/* Your own templates are already in My templates. Usernames are unique. */}
                {template.owner_username !== username && (
                  <button
                    type="button"
                    className={secondaryButtonCls}
                    disabled={copyMutation.isPending}
                    onClick={() => handleCopy(template)}
                  >
                    Copy to my templates
                  </button>
                )}
              </>
            }
          />
        ))}
      </ul>
    )
  }

  return (
    <>
      <h2 className={pageTitleCls}>Library</h2>
      <div className={filterBarCls}>
        <label className={labelCls}>
          Name
          <input
            className={inputCls}
            value={filters.q}
            onChange={(e) => setFilter({ q: e.target.value })}
            placeholder="e.g. boots"
          />
        </label>
        <label className={labelCls}>
          Item category
          <select
            className={filterSelectCls}
            value={filters.category}
            onChange={(e) => setFilter({ category: e.target.value })}
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelCls}>
          Tag
          <input
            className={inputCls}
            value={filters.tag}
            onChange={(e) => setFilter({ tag: e.target.value })}
            placeholder="e.g. leveling"
          />
        </label>
      </div>
      {copyMutation.error && <p className={statusErrorTextCls}>{copyMutation.error.message}</p>}
      {results}
      {openedTemplate && (
        <OpenOnTradeDialog template={openedTemplate} onClose={() => setOpenedTemplate(null)} />
      )}
    </>
  )
}
