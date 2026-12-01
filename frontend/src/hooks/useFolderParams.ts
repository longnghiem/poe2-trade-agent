import { useSearchParams } from 'react-router-dom'
import { ALL_TEMPLATES } from '../lib/folders'

/**
 * The folder and tags picked on My templates, kept in the address (`/?folder=Boots&tag=cheap&tag=endgame`),
 * so the sidebar and the page both read them, and Back and reload keep them. No folder means
 * {@link ALL_TEMPLATES}; no tag means no tag filter.
 */
export function useFolderParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const folder = searchParams.get('folder') ?? ALL_TEMPLATES
  const tags = searchParams.getAll('tag')

  /** Picks a folder and keeps the tags; All templates leaves `folder` out of the address. */
  const setFolder = (newFolder: string) => {
    const params = new URLSearchParams(searchParams)
    if (newFolder === ALL_TEMPLATES) params.delete('folder')
    else params.set('folder', newFolder)
    setSearchParams(params)
  }

  /** Adds the tag to the picked ones, or removes it if it's picked already; the folder stays. */
  const toggleTag = (tag: string) => {
    const params = new URLSearchParams(searchParams)
    if (tags.includes(tag)) params.delete('tag', tag)
    else params.append('tag', tag)
    setSearchParams(params)
  }

  return { folder, tags, setFolder, toggleTag }
}
