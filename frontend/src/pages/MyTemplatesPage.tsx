import { useState } from 'react'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import type { Template } from '../api/schemas'
import { CopyIcon, GlobeIcon, PencilIcon, SlidersIcon, TrashIcon } from '../components/icons'
import { OpenOnTradeDialog } from '../components/OpenOnTradeDialog'
import { TemplateCard } from '../components/TemplateCard'
import {
  useCreateTemplate,
  useDeleteTemplate,
  useTemplates,
  useUpdateTemplate,
} from '../hooks/useTemplates'
import { useLeague } from '../hooks/useLeagues'
import { TAB_BLOCKED_MESSAGE, useOpenOnTrade } from '../hooks/useTradeLinks'
import { createLogger } from '../lib/logger'
import {
  adjustIconCls,
  cardListCls,
  chipActiveCls,
  chipCls,
  chipListCls,
  deleteIconCls,
  duplicateIconCls,
  editIconCls,
  folderTitleCls,
  folderToggleCls,
  iconButtonCls,
  mutedTextCls,
  pageHeaderCls,
  pageTitleCls,
  publishedIconCls,
  statusErrorTextCls,
  submitButtonCls,
  textLinkCls,
  unpublishedIconCls,
} from '../styles'

/** The group name of templates without a folder; it's listed last. */
const NO_FOLDER = 'No folder'

/** The first group: the starred templates, which also stay in their own folders. */
const FAVORITES = 'Favorites'

/** Key under which the names of the closed folders are kept in localStorage. */
const CLOSED_FOLDERS_KEY = 'poe2.closedFolders'
const closedFoldersSchema = z.array(z.string())
const logger = createLogger('folders')

/** The folders that were closed last time; all folders are open if nothing (readable) is stored. */
function loadClosedFolders(): Set<string> {
  const stored = localStorage.getItem(CLOSED_FOLDERS_KEY)
  if (stored === null) return new Set()
  try {
    return new Set(closedFoldersSchema.parse(JSON.parse(stored)))
  } catch (error) {
    logger.warn('Ignoring the closed folders stored in localStorage', error)
    return new Set()
  }
}

/** Groups templates by folder, sorted by folder name, with "No folder" last. */
function groupByFolder(templates: Template[]): [string, Template[]][] {
  const groups = new Map<string, Template[]>()
  for (const template of templates) {
    const folder = template.folder ?? NO_FOLDER
    groups.set(folder, [...(groups.get(folder) ?? []), template])
  }
  return [...groups].sort(([a], [b]) =>
    a === NO_FOLDER ? 1 : b === NO_FOLDER ? -1 : a.localeCompare(b),
  )
}

export function MyTemplatesPage() {
  const { data: templates, error, isPending } = useTemplates()
  const updateMutation = useUpdateTemplate()
  const deleteMutation = useDeleteTemplate()
  const createMutation = useCreateTemplate()
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  // The folders whose templates are hidden, remembered in localStorage.
  const [closedFolders, setClosedFolders] = useState(loadClosedFolders)

  const toggleFolder = (folder: string) => {
    const closed = new Set(closedFolders)
    if (closed.has(folder)) closed.delete(folder)
    else closed.add(folder)
    localStorage.setItem(CLOSED_FOLDERS_KEY, JSON.stringify([...closed]))
    setClosedFolders(closed)
  }
  // The template whose Open dialog is shown, or null.
  const [openedTemplate, setOpenedTemplate] = useState<Template | null>(null)
  const { league } = useLeague()
  const { openOnTrade, isTabBlocked, error: openError } = useOpenOnTrade()

  // A click on a card opens the trade site at once. Without a league yet (no list, nothing typed
  // before), the dialog opens instead, to type one.
  const handleOpen = (template: Template) => {
    if (league.trim() === '') setOpenedTemplate(template)
    else openOnTrade(league, template)
  }

  // The copy stays in the same folder; it starts private and not starred.
  const handleDuplicate = (template: Template) => {
    createMutation.mutate({
      ...template,
      name: `Copy of ${template.name}`.slice(0, 100),
      is_public: false,
      is_favorite: false,
    })
  }

  const handleDelete = (template: Template) => {
    if (window.confirm(`Delete "${template.name}"?`)) {
      deleteMutation.mutate(template.id)
    }
  }

  const handleToggleFavorite = (template: Template) => {
    updateMutation.mutate({
      id: template.id,
      data: { ...template, is_favorite: !template.is_favorite },
    })
  }

  const handleTogglePublic = (template: Template) => {
    updateMutation.mutate({
      id: template.id,
      data: { ...template, is_public: !template.is_public },
    })
  }

  const header = (
    <div className={pageHeaderCls}>
      <h2 className={pageTitleCls}>My templates</h2>
      <Link className={submitButtonCls} to="/templates/new">
        New template
      </Link>
    </div>
  )

  if (isPending) {
    return (
      <>
        {header}
        <p className={mutedTextCls}>Loading...</p>
      </>
    )
  }
  if (error) {
    return (
      <>
        {header}
        <p className={statusErrorTextCls}>{error.message}</p>
      </>
    )
  }
  if (templates.length === 0) {
    return (
      <>
        {header}
        <p className={mutedTextCls}>
          No templates yet.{' '}
          <Link className={textLinkCls} to="/templates/new">
            Create one
          </Link>{' '}
          or copy one from the{' '}
          <Link className={textLinkCls} to="/library">
            Library
          </Link>
          .
        </p>
      </>
    )
  }

  const allTags = [...new Set(templates.flatMap((template) => template.tags))].sort()
  const shownTemplates = selectedTag
    ? templates.filter((template) => template.tags.includes(selectedTag))
    : templates
  const actionError =
    updateMutation.error ?? deleteMutation.error ?? createMutation.error ?? openError

  return (
    <>
      {header}
      {actionError && <p className={statusErrorTextCls}>{actionError.message}</p>}
      {isTabBlocked && <p className={statusErrorTextCls}>{TAB_BLOCKED_MESSAGE}</p>}
      {allTags.length > 0 && (
        <div className={chipListCls}>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={tag === selectedTag}
              className={tag === selectedTag ? chipActiveCls : chipCls}
              onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
      {/* Favorites is always shown first, even when it's empty. */}
      {[
        [FAVORITES, shownTemplates.filter((template) => template.is_favorite)] as const,
        ...groupByFolder(shownTemplates),
      ].map(([folder, folderTemplates]) => (
        <section key={folder}>
          <h3 className={folderTitleCls}>
            <button
              type="button"
              className={folderToggleCls}
              aria-expanded={!closedFolders.has(folder)}
              onClick={() => toggleFolder(folder)}
            >
              <span aria-hidden="true">{closedFolders.has(folder) ? '▸' : '▾'}</span>
              {folder}
            </button>
          </h3>
          {!closedFolders.has(folder) && (
            <>
              {folderTemplates.length === 0 && (
                <p className={mutedTextCls}>
                  No favorites yet. Click ☆ on a template to add it here.
                </p>
              )}
              <ul className={cardListCls}>
                {folderTemplates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onOpen={() => handleOpen(template)}
                    onToggleFavorite={() => handleToggleFavorite(template)}
                    actions={
                      <>
                        <Link
                          className={`${iconButtonCls} ${editIconCls}`}
                          to={`/templates/${template.id}/edit`}
                          aria-label="Edit"
                          title="Edit"
                        >
                          <PencilIcon />
                        </Link>
                        {/* Green while the template is public; the label says what a click does. */}
                        <button
                          type="button"
                          className={`${iconButtonCls} ${template.is_public ? publishedIconCls : unpublishedIconCls}`}
                          onClick={() => handleTogglePublic(template)}
                          aria-label={template.is_public ? 'Unpublish' : 'Publish to Library'}
                          title={template.is_public ? 'Unpublish' : 'Publish to Library'}
                        >
                          <GlobeIcon />
                        </button>
                        <button
                          type="button"
                          className={`${iconButtonCls} ${duplicateIconCls}`}
                          disabled={createMutation.isPending}
                          onClick={() => handleDuplicate(template)}
                          aria-label="Duplicate"
                          title="Duplicate"
                        >
                          <CopyIcon />
                        </button>
                        <button
                          type="button"
                          className={`${iconButtonCls} ${adjustIconCls}`}
                          onClick={() => setOpenedTemplate(template)}
                          aria-label="Change a few numbers before search"
                          title="Change a few numbers before search"
                        >
                          <SlidersIcon />
                        </button>
                        <button
                          type="button"
                          className={`${iconButtonCls} ${deleteIconCls}`}
                          onClick={() => handleDelete(template)}
                          aria-label="Delete"
                          title="Delete"
                        >
                          <TrashIcon />
                        </button>
                      </>
                    }
                  />
                ))}
              </ul>
            </>
          )}
        </section>
      ))}
      {openedTemplate && (
        <OpenOnTradeDialog template={openedTemplate} onClose={() => setOpenedTemplate(null)} />
      )}
    </>
  )
}
