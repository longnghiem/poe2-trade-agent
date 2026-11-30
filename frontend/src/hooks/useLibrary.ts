import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { copyTemplate, fetchLibrary, type LibraryFilters } from '../api/library'

/** The public templates for these filters. Each set of filters is cached on its own, and a change fetches again. */
export function useLibrary(filters: LibraryFilters) {
  return useQuery({
    queryKey: ['library', filters],
    queryFn: () => fetchLibrary(filters),
    // Keeps the last list on screen while the next one loads, so typing in a filter doesn't flicker.
    placeholderData: keepPreviousData,
  })
}

/** Copies a public template into your templates. My templates fetches its list again when it opens, so the copy shows there. */
export function useCopyTemplate() {
  return useMutation({ mutationFn: (id: string) => copyTemplate(id) })
}
