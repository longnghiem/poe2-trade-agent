import { z } from 'zod'
import { apiFetch } from './client'
import { type Note, noteSchema } from './schemas'

/** What the client sends to create or replace a {@link Note}: its title and markdown body. */
export type NoteIn = Pick<Note, 'title' | 'body'>

/** Calls `GET /notes`: your notes, sorted by title. */
export function fetchNotes(): Promise<Note[]> {
  return apiFetch('/notes', z.array(noteSchema))
}

/** Calls `POST /notes`. */
export function createNote(data: NoteIn): Promise<Note> {
  return apiFetch('/notes', noteSchema, { method: 'POST', body: JSON.stringify(data) })
}

/** Calls `PUT /notes/{id}`, which replaces the title and the body, so send both. */
export function updateNote(id: string, data: NoteIn): Promise<Note> {
  return apiFetch(`/notes/${id}`, noteSchema, { method: 'PUT', body: JSON.stringify(data) })
}

/** Calls `DELETE /notes/{id}`. */
export function deleteNote(id: string): Promise<void> {
  return apiFetch(`/notes/${id}`, null, { method: 'DELETE' })
}
