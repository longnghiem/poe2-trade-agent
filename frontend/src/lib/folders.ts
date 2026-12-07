import type { Template } from '../api/schemas'

/** The first entry of the folder list: every template. */
export const ALL_TEMPLATES = 'All templates'

/** The starred templates, which also stay in their own folders. */
export const FAVORITES = 'Favorites'

/** The group name of templates without a folder; it's listed last. */
export const NO_FOLDER = 'No folder'

/** Whether `folder` is a folder the user named, so it can be renamed and opened all at once. */
export function isRealFolder(folder: string): boolean {
  return folder !== ALL_TEMPLATES && folder !== FAVORITES && folder !== NO_FOLDER
}

/** The folders to pick from: All templates, Favorites, the user's folders A–Z, and No folder if it's used. */
export function folderNames(templates: Template[]): string[] {
  const named = new Set<string>()
  for (const template of templates) {
    if (template.folder !== null) named.add(template.folder)
  }
  const hasNoFolder = templates.some((template) => template.folder === null)
  return [
    ALL_TEMPLATES,
    FAVORITES,
    ...[...named].sort((a, b) => a.localeCompare(b)),
    ...(hasNoFolder ? [NO_FOLDER] : []),
  ]
}

/** The templates shown when `folder` is picked. */
export function templatesInFolder(templates: Template[], folder: string): Template[] {
  if (folder === ALL_TEMPLATES) return templates
  if (folder === FAVORITES) return templates.filter((template) => template.is_favorite)
  return templates.filter((template) => (template.folder ?? NO_FOLDER) === folder)
}
