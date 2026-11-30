/** Key under which the folder of the last saved template is kept in localStorage. */
const LAST_FOLDER_KEY = 'poe2.lastFolder'

/** The folder of the last saved template, for a new template to start in; `null` if none. */
export function loadLastFolder(): string | null {
  return localStorage.getItem(LAST_FOLDER_KEY)
}

/** Remembers the folder of a template that's being saved; no folder forgets it. */
export function saveLastFolder(folder: string | null): void {
  if (folder) localStorage.setItem(LAST_FOLDER_KEY, folder)
  else localStorage.removeItem(LAST_FOLDER_KEY)
}
