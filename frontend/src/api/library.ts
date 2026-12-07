import { z } from 'zod'
import { apiFetch } from './client'
import {
  type LibraryTemplate,
  libraryTemplateSchema,
  type Template,
  templateSchema,
} from './schemas'

/** The library's filters; an empty text means "any". */
export interface LibraryFilters {
  /** Part of the name, in any case. */
  q: string
  category: string
  /** One tag, exactly as it was typed in the template. */
  tag: string
}

/** No filter set: the newest public templates. */
export const NO_FILTERS: LibraryFilters = { q: '', category: '', tag: '' }

/** Reads the Library's one search box: "#leveling" searches the tag "leveling", anything else part of the name. */
export function parseLibrarySearch(text: string): Pick<LibraryFilters, 'q' | 'tag'> {
  const trimmed = text.trim()
  return trimmed.startsWith('#') ? { q: '', tag: trimmed.slice(1).trim() } : { q: trimmed, tag: '' }
}

/** Calls `GET /library`: up to 50 public templates, the last changed first. Only the filters that are set go into the address. */
export function fetchLibrary(filters: LibraryFilters): Promise<LibraryTemplate[]> {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.category) params.set('category', filters.category)
  if (filters.tag.trim()) params.set('tag', filters.tag.trim())
  const query = params.toString()
  return apiFetch(query ? `/library?${query}` : '/library', z.array(libraryTemplateSchema))
}

/** Calls `POST /library/{id}/copy`: your private copy, named "Copy of ...", without a folder. */
export function copyTemplate(id: string): Promise<Template> {
  return apiFetch(`/library/${id}/copy`, templateSchema, { method: 'POST' })
}
