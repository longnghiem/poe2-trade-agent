import { type ReactNode, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { parseLibrarySearch } from '../api/library'
import type { LibraryTemplate } from '../api/schemas'
import { useAuth } from '../auth/useAuth'
import { CopyIcon, SlidersIcon } from '../components/icons'
import { CardColumnsToggle } from '../components/CardColumnsToggle'
import { OpenOnTradeDialog } from '../components/OpenOnTradeDialog'
import { TemplateCard } from '../components/TemplateCard'
import { useCardColumns } from '../hooks/useCardColumns'
import { useCopyTemplate, useLibrary } from '../hooks/useLibrary'
import { useLibraryCategory } from '../hooks/useLibraryCategory'
import { useOpenOnTrade } from '../hooks/useTradeLinks'
import {
  adjustIconCls,
  cardListCls,
  cardListOneColumnCls,
  duplicateIconCls,
  iconButtonCls,
  iconButtonSpacerCls,
  librarySearchCls,
  mutedTextCls,
  pageHeaderCls,
  pageHeaderTitleCls,
  pageSubtitleCls,
  pageTitleBlockCls,
  statusErrorTextCls,
  textLinkCls,
} from '../styles'

/** Public templates from everyone, the last changed first: filter them, copy one into your templates, or open it on the trade site. */
export function LibraryPage() {
  // The category is picked in the sidebar; the search box holds a name or "#tag".
  const { category } = useLibraryCategory()
  const [search, setSearch] = useState('')
  const filters = { category, ...parseLibrarySearch(search) }
  const { data: templates, error, isPending } = useLibrary(filters)
  // Two cards per row, or one; the same choice as on My templates.
  const { columns, setColumns } = useCardColumns()
  const copyMutation = useCopyTemplate()
  const navigate = useNavigate()
  const { username } = useAuth()
  // The template whose Open dialog is shown, or null.
  const [openedTemplate, setOpenedTemplate] = useState<LibraryTemplate | null>(null)
  const { openOnTrade, notice, error: openError } = useOpenOnTrade()

  const hasFilters = filters.q !== '' || filters.category !== '' || filters.tag !== ''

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
      <ul className={columns === 2 ? cardListCls : cardListOneColumnCls}>
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onOpen={() => openOnTrade(template)}
            wide={columns === 1}
            byline={`by ${template.owner_username}`}
            actions={
              <>
                {/* Your own templates are already in My templates. Usernames are unique. An empty space keeps
                    the buttons as wide as on the others' cards, so the columns of the wide cards line up. */}
                {template.owner_username === username ? (
                  <span className={iconButtonSpacerCls} />
                ) : (
                  <button
                    type="button"
                    className={`${iconButtonCls} ${duplicateIconCls}`}
                    disabled={copyMutation.isPending}
                    onClick={() => handleCopy(template)}
                    aria-label="Copy to my templates"
                    title="Copy to my templates"
                  >
                    <CopyIcon />
                  </button>
                )}
                <button
                  type="button"
                  className={`${iconButtonCls} ${adjustIconCls}`}
                  onClick={() => setOpenedTemplate(template)}
                  aria-label="Change a few numbers before search"
                  title="Change a few numbers before search"
                >
                  <SlidersIcon />
                </button>
              </>
            }
          />
        ))}
      </ul>
    )
  }

  return (
    <>
      <div className={pageHeaderCls}>
        <div className={pageTitleBlockCls}>
          <h2 className={pageHeaderTitleCls}>Library</h2>
          <p className={pageSubtitleCls}>Public templates from everyone</p>
        </div>
        <input
          className={librarySearchCls}
          type="search"
          aria-label="Search by name or #tag"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or #tag"
        />
        <CardColumnsToggle columns={columns} onChange={setColumns} />
      </div>
      {copyMutation.error && <p className={statusErrorTextCls}>{copyMutation.error.message}</p>}
      {openError && <p className={statusErrorTextCls}>{openError.message}</p>}
      {notice && <p className={statusErrorTextCls}>{notice}</p>}
      {results}
      {openedTemplate && (
        <OpenOnTradeDialog template={openedTemplate} onClose={() => setOpenedTemplate(null)} />
      )}
    </>
  )
}
