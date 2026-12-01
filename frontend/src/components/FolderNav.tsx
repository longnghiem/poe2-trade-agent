import { useNavigate } from 'react-router-dom'
import { useFolderParams } from '../hooks/useFolderParams'
import { useTemplates } from '../hooks/useTemplates'
import { folderNames, templatesInFolder } from '../lib/folders'
import {
  sideAddButtonCls,
  sideCountCls,
  sideHeadingCls,
  sideHeadingRowCls,
  sideItemActiveCls,
  sideItemCls,
  sideSectionCls,
  sideTagActiveCls,
  sideTagCls,
  sideTagListCls,
} from '../styles'

/** The sidebar of My templates: the folders with their counts, then the tags to filter by. */
export function FolderNav() {
  const { data: templates } = useTemplates()
  const { folder, tags, setFolder, toggleTag } = useFolderParams()
  const navigate = useNavigate()

  // Nothing while the list loads or if it failed; the page shows that.
  if (!templates) return null

  const allTags = [...new Set(templates.flatMap((template) => template.tags))].sort()

  /**
   * A folder exists only through its templates, so a new folder starts as a new template in it: the
   * editor opens with the folder filled in, and the folder appears here once that template is saved.
   */
  const startNewFolder = () => {
    // A folder name has at most 50 characters.
    const name = window.prompt('Name of the new folder')?.trim().slice(0, 50)
    if (name) navigate(`/templates/new?${new URLSearchParams({ folder: name })}`)
  }

  return (
    <>
      <section className={sideSectionCls}>
        <div className={sideHeadingRowCls}>
          <h2 className={sideHeadingCls}>Folders</h2>
          <button
            type="button"
            className={sideAddButtonCls}
            aria-label="New folder"
            title="New folder: start a new template in it"
            onClick={startNewFolder}
          >
            +
          </button>
        </div>
        {folderNames(templates).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === folder}
            className={name === folder ? sideItemActiveCls : sideItemCls}
            onClick={() => setFolder(name)}
          >
            <span>{name}</span>
            <span className={sideCountCls}>{templatesInFolder(templates, name).length}</span>
          </button>
        ))}
      </section>
      {allTags.length > 0 && (
        <section className={sideSectionCls}>
          <h2 className={sideHeadingCls}>Tags</h2>
          <div className={sideTagListCls}>
            {allTags.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={tags.includes(name)}
                className={tags.includes(name) ? sideTagActiveCls : sideTagCls}
                onClick={() => toggleTag(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
