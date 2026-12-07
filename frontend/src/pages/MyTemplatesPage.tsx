import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Template } from '../api/schemas'
import { CopyIcon, PencilIcon, PublishIcon, SlidersIcon, TrashIcon } from '../components/icons'
import { CardColumnsToggle } from '../components/CardColumnsToggle'
import { OpenOnTradeDialog } from '../components/OpenOnTradeDialog'
import { TemplateCard } from '../components/TemplateCard'
import { useCardColumns } from '../hooks/useCardColumns'
import { useFolderParams } from '../hooks/useFolderParams'
import {
  useCreateTemplate,
  useDeleteTemplate,
  useRenameFolder,
  useTemplates,
  useUpdateTemplate,
} from '../hooks/useTemplates'
import { useOpenOnTrade } from '../hooks/useTradeLinks'
import { ALL_TEMPLATES, FAVORITES, isRealFolder, templatesInFolder } from '../lib/folders'
import { loadLastFolder, saveLastFolder } from '../lib/lastFolder'
import {
  adjustIconCls,
  cardListCls,
  cardListOneColumnCls,
  deleteIconCls,
  duplicateIconCls,
  editIconCls,
  folderNameInputCls,
  folderRenameButtonCls,
  iconButtonCls,
  mutedTextCls,
  openAllButtonCls,
  pageHeaderCls,
  pageHeaderTitleCls,
  publishedIconCls,
  statusErrorTextCls,
  submitButtonCls,
  textLinkCls,
  unpublishedIconCls,
} from '../styles'

export function MyTemplatesPage() {
  const { data: templates, error, isPending } = useTemplates()
  const updateMutation = useUpdateTemplate()
  const deleteMutation = useDeleteTemplate()
  const createMutation = useCreateTemplate()
  // The folder and tags picked in the sidebar.
  const { folder, tags, setFolder } = useFolderParams()
  // Two cards per row, or one; the same choice as in the Library.
  const { columns, setColumns } = useCardColumns()

  const renameMutation = useRenameFolder()
  // Whether the folder's name is being edited, and the name typed so far.
  const [isRenaming, setIsRenaming] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')

  const startRename = () => {
    setIsRenaming(true)
    setNewFolderName(folder)
  }

  /** Renames the folder; the page and the last folder in localStorage follow the new name. */
  const finishRename = () => {
    setIsRenaming(false)
    const oldName = folder
    const newName = newFolderName.trim()
    if (newName === '' || newName === oldName) return
    renameMutation.mutate(
      { oldName, newName },
      {
        onSuccess: () => {
          setFolder(newName)
          if (loadLastFolder() === oldName) saveLastFolder(newName)
        },
      },
    )
  }

  // The template whose Open dialog is shown, or null.
  const [openedTemplate, setOpenedTemplate] = useState<Template | null>(null)
  const { openOnTrade, openAllOnTrade, notice, error: openError } = useOpenOnTrade()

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

  // The templates of the picked folder that have every picked tag.
  const shownTemplates = templatesInFolder(templates ?? [], folder).filter((template) =>
    tags.every((tag) => template.tags.includes(tag)),
  )

  const header = (
    <div className={pageHeaderCls}>
      {isRenaming ? (
        // Enter saves; Escape or clicking elsewhere keeps the old name.
        <input
          className={folderNameInputCls}
          aria-label={`New name for ${folder}`}
          title="Enter to save, Escape to cancel"
          value={newFolderName}
          maxLength={50}
          autoFocus
          onChange={(e) => setNewFolderName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') finishRename()
            if (e.key === 'Escape') setIsRenaming(false)
          }}
          onBlur={() => setIsRenaming(false)}
        />
      ) : (
        <h2 className={pageHeaderTitleCls}>{folder}</h2>
      )}
      {/* All templates, Favorites and No folder aren't real folder names, so they can't be renamed. */}
      {isRealFolder(folder) && !isRenaming && (
        <button
          type="button"
          className={folderRenameButtonCls}
          aria-label={`Rename ${folder}`}
          title="Rename folder"
          onClick={startRename}
        >
          <PencilIcon />
        </button>
      )}
      {/* Not for All templates: opening every template at once is too much. */}
      {folder !== ALL_TEMPLATES && shownTemplates.length > 0 && (
        <button
          type="button"
          className={openAllButtonCls}
          title="Open every template in this folder on the trade site"
          onClick={() => openAllOnTrade(shownTemplates)}
        >
          Open all {shownTemplates.length} ↗
        </button>
      )}
      <CardColumnsToggle columns={columns} onChange={setColumns} />
      <Link className={submitButtonCls} to="/templates/new">
        + New template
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

  const actionError =
    updateMutation.error ??
    deleteMutation.error ??
    createMutation.error ??
    renameMutation.error ??
    openError

  return (
    <>
      {header}
      {actionError && <p className={statusErrorTextCls}>{actionError.message}</p>}
      {notice && <p className={statusErrorTextCls}>{notice}</p>}
      {shownTemplates.length === 0 && (
        <p className={mutedTextCls}>
          {folder === FAVORITES && tags.length === 0
            ? 'No favorites yet. Click ☆ on a template to add it here.'
            : 'No templates here.'}
        </p>
      )}
      <ul className={columns === 2 ? cardListCls : cardListOneColumnCls}>
        {shownTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onOpen={() => openOnTrade(template)}
            wide={columns === 1}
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
                  <PublishIcon />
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
      {openedTemplate && (
        <OpenOnTradeDialog template={openedTemplate} onClose={() => setOpenedTemplate(null)} />
      )}
    </>
  )
}
