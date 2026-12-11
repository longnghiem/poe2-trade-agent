import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createNote, deleteNote, fetchNotes, type NoteIn, updateNote } from '../api/notes'

/** The cache key of the note list; every change to a note reloads it. */
const NOTES_QUERY_KEY = ['notes'] as const

export interface UpdateNoteVariables {
  id: string
  data: NoteIn
}

/** Your notes, from the cache or the backend. */
export function useNotes() {
  return useQuery({ queryKey: NOTES_QUERY_KEY, queryFn: fetchNotes })
}

/** Creates a note, then reloads the list. */
export function useCreateNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: NoteIn) => createNote(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY }),
  })
}

/** Replaces a note, then reloads the list. */
export function useUpdateNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: UpdateNoteVariables) => updateNote(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY }),
  })
}

/** Deletes a note, then reloads the list. */
export function useDeleteNote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEY }),
  })
}
